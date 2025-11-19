import { useState, useEffect, useCallback } from "react"
import { FlaskConical, Loader2 } from "lucide-react"

import Toolbar from "@/components/ide/Toolbar"
import FileTree from "@/components/ide/FileTree"
import CodeEditor from "@/components/ide/CodeEditor"
import ConsolePanel from "@/components/ide/ConsolePanel"
import AIPanel from "@/components/ide/AIPanel"
import AISuggestionsModal from "@/components/ide/AISuggestionsModal"
import RefactorPanel from "@/components/ide/RefactorPanel"
import DebugPanel from "@/components/ide/DebugPanel"
import { Button } from "@/components/ui/button"
import { base44 } from "@/api/aiClient"
import { detectLanguageFromFileName } from "@/lib/utils"

const SUGGESTION_SCHEMA = {
  type: "object",
  properties: {
    suggestions: {
      type: "array",
      items: { type: "string" }
    }
  }
}

const DEBUG_SCHEMA = {
  type: "object",
  properties: {
    rootCause: { type: "string" },
    lineNumber: { type: "number" },
    suggestion: { type: "string" },
    fixedCode: { type: "string" }
  }
}

const MODAL_COPY = {
  complete: {
    title: "AI Code Completion",
    subtitle: "Select the best way to finish your snippet",
    singleSuggestion: false
  },
  fix: {
    title: "AI Bug Fixes",
    subtitle: "Choose a patch to resolve the current issue",
    singleSuggestion: false
  },
  generate: {
    title: "AI Code Generation",
    subtitle: "Generate working code from the existing comments",
    singleSuggestion: false
  },
  explain: {
    title: "AI Code Explanation",
    subtitle: "Understand what your code is doing",
    singleSuggestion: true
  },
  comment: {
    title: "AI Documentation",
    subtitle: "Let AI add helpful inline comments",
    singleSuggestion: false
  }
}

const MIN_LEFT_WIDTH = 220
const MAX_LEFT_WIDTH = 520
const MIN_RIGHT_WIDTH = 280
const MAX_RIGHT_WIDTH = 520
const MIN_CONSOLE_HEIGHT = 160
const MAX_CONSOLE_HEIGHT = 360

function cleanAISnippet(text) {
  if (typeof text !== "string") {
    return JSON.stringify(text, null, 2)
  }
  let trimmed = text.trim()
  if (trimmed.startsWith("```")) {
    trimmed = trimmed.replace(/^```[a-zA-Z0-9_-]*\n?/, "")
  }
  if (trimmed.endsWith("```")) {
    trimmed = trimmed.slice(0, -3)
  }
  return trimmed.trim()
}

export default function IDE() {
  const [files, setFiles] = useState([])
  const [currentFile, setCurrentFile] = useState(null)
  const [code, setCode] = useState("")
  const [originalCode, setOriginalCode] = useState("")
  const [fileName, setFileName] = useState("main.js")
  const [language, setLanguage] = useState("javascript")
  const [consoleOutput, setConsoleOutput] = useState("")
  const [isRunning, setIsRunning] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isTesting, setIsTesting] = useState(false)
  const [hasError, setHasError] = useState(false)
  const [selectedCode, setSelectedCode] = useState(null)

  const [leftPanelWidth, setLeftPanelWidth] = useState(280)
  const [rightPanelWidth, setRightPanelWidth] = useState(360)
  const [consolePanelHeight, setConsolePanelHeight] = useState(220)
  const [isLeftCollapsed, setIsLeftCollapsed] = useState(false)
  const [isRightCollapsed, setIsRightCollapsed] = useState(false)
  const [isConsoleCollapsed, setIsConsoleCollapsed] = useState(false)
  const [isResizingLeft, setIsResizingLeft] = useState(false)
  const [isResizingRight, setIsResizingRight] = useState(false)
  const [isResizingConsole, setIsResizingConsole] = useState(false)

  const [showAISuggestions, setShowAISuggestions] = useState(false)
  const [aiModalMeta, setAiModalMeta] = useState({ title: "", subtitle: "", type: "complete", singleSuggestion: false })
  const [aiSuggestions, setAISuggestions] = useState([])
  const [isGeneratingSuggestions, setIsGeneratingSuggestions] = useState(false)

  const [showRefactorPanel, setShowRefactorPanel] = useState(false)

  const [showDebugPanel, setShowDebugPanel] = useState(false)
  const [debugInfo, setDebugInfo] = useState(null)
  const [isAnalyzingDebug, setIsAnalyzingDebug] = useState(false)

  const hasUnsavedChanges = code !== originalCode || fileName !== (currentFile?.name || "main.js")

  const safeCode = typeof code === "string" ? code : ""
  const safeLanguage = typeof language === "string" ? language : "javascript"
  const safeFileName = typeof fileName === "string" ? fileName : "untitled"

  const loadFiles = useCallback(async () => {
    try {
      const list = await base44.entities.CodeFile.list("-updated_date")
      setFiles(Array.isArray(list) ? list : [])
    } catch (error) {
      console.error("Failed to load files:", error)
      setFiles([])
    }
  }, [])

  useEffect(() => {
    loadFiles()
  }, [loadFiles])

  useEffect(() => {
    if (files.length === 0) {
      setCurrentFile(null)
      return
    }

    if (!currentFile) {
      handleFileSelect(files[0])
      return
    }

    const updated = files.find((file) => file.id === currentFile.id)
    if (updated && !hasUnsavedChanges) {
      setCurrentFile(updated)
      setCode(updated.content || "")
      setOriginalCode(updated.content || "")
      setFileName(updated.name || "untitled")
      setLanguage(updated.language || detectLanguageFromFileName(updated.name) || "javascript")
    }
  }, [files])

  useEffect(() => {
    const detected = detectLanguageFromFileName(fileName)
    if (detected && detected !== language) {
      setLanguage(detected)
    }
  }, [fileName, language])

  useEffect(() => {
    const handleMouseMove = (event) => {
      if (isResizingLeft) {
        const newWidth = Math.max(MIN_LEFT_WIDTH, Math.min(MAX_LEFT_WIDTH, event.clientX))
        setLeftPanelWidth(newWidth)
      } else if (isResizingRight) {
        const newWidth = Math.max(MIN_RIGHT_WIDTH, Math.min(MAX_RIGHT_WIDTH, window.innerWidth - event.clientX))
        setRightPanelWidth(newWidth)
      } else if (isResizingConsole) {
        const newHeight = Math.max(MIN_CONSOLE_HEIGHT, Math.min(MAX_CONSOLE_HEIGHT, window.innerHeight - event.clientY))
        setConsolePanelHeight(newHeight)
      }
    }

    const handleMouseUp = () => {
      setIsResizingLeft(false)
      setIsResizingRight(false)
      setIsResizingConsole(false)
      document.body.style.userSelect = ""
      document.body.style.cursor = ""
    }

    if (isResizingLeft || isResizingRight || isResizingConsole) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
      document.body.style.userSelect = "none"
      document.body.style.cursor = isResizingConsole ? "row-resize" : "col-resize"
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
      document.body.style.userSelect = ""
      document.body.style.cursor = ""
    }
  }, [isResizingLeft, isResizingRight, isResizingConsole])

  const handleFileSelect = (file) => {
    if (!file) return
    setCurrentFile(file)
    setCode(file.content || "")
    setOriginalCode(file.content || "")
    setFileName(file.name || "untitled")
    setLanguage(file.language || detectLanguageFromFileName(file.name) || "javascript")
    setConsoleOutput("")
    setHasError(false)
    setSelectedCode(null)
    setDebugInfo(null)
    setShowDebugPanel(false)
  }

  const handleNewFile = async (fileData) => {
    try {
      const newFile = await base44.entities.CodeFile.create(fileData)
      setCurrentFile(newFile)
      setCode(newFile.content || "")
      setOriginalCode(newFile.content || "")
      setFileName(newFile.name || "untitled")
      setLanguage(newFile.language || detectLanguageFromFileName(newFile.name) || "javascript")
      setSelectedCode(null)
      loadFiles()
    } catch (error) {
      console.error("Failed to create file:", error)
    }
  }

  const handleDeleteFile = async (id) => {
    try {
      await base44.entities.CodeFile.delete(id)
      if (currentFile?.id === id) {
        setCurrentFile(null)
        setCode("")
        setOriginalCode("")
        setFileName("main.js")
        setLanguage("javascript")
        setSelectedCode(null)
        setConsoleOutput("")
      }
      loadFiles()
    } catch (error) {
      console.error("Failed to delete file:", error)
    }
  }

  const handleSave = async () => {
    if (isSaving) return
    const payload = {
      name: fileName?.trim() || "untitled.js",
      language: language || "javascript",
      content: code || ""
    }

    try {
      setIsSaving(true)
      const savedFile = currentFile?.id
        ? await base44.entities.CodeFile.update(currentFile.id, payload)
        : await base44.entities.CodeFile.create({ ...payload, description: "Code file" })

      setCurrentFile(savedFile)
      setOriginalCode(payload.content)
      setFileName(savedFile.name || payload.name)
      setLanguage(savedFile.language || payload.language)
      setConsoleOutput("✅ File saved successfully!")
      setHasError(false)
      setDebugInfo(null)
      setShowDebugPanel(false)
      loadFiles()
    } catch (error) {
      console.error("Failed to save file:", error)
      setConsoleOutput(`❌ Failed to save file: ${error.message || "Unknown error"}`)
      setHasError(true)
    } finally {
      setIsSaving(false)
    }
  }

  const analyzeDebugInfo = async (errorOutput) => {
    if (!safeCode.trim()) return
    setShowDebugPanel(true)
    setIsAnalyzingDebug(true)
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `You are an expert debugger. Analyze the following ${safeLanguage} code and runtime error output. Respond with JSON matching the schema. Provide a short rootCause, optional lineNumber, a concise suggestion, and fixedCode that resolves the error.\n\nCode:\n\`\`\`${safeLanguage}\n${safeCode}\n\`\`\`\n\nError Output:\n${errorOutput}`,
        response_json_schema: DEBUG_SCHEMA
      })
      setDebugInfo(response)
    } catch (error) {
      console.error("Failed to analyze error:", error)
      setDebugInfo({
        rootCause: errorOutput,
        suggestion: error.message || "Unable to analyze error",
        fixedCode: ""
      })
    } finally {
      setIsAnalyzingDebug(false)
    }
  }

  const handleRun = async () => {
    if (!safeCode.trim()) {
      setConsoleOutput("Error: No code to execute")
      setHasError(true)
      return
    }

    setIsRunning(true)
    setConsoleOutput("Running code...\n")
    setHasError(false)

    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `You are a code execution simulator. Execute the following ${safeLanguage} code and provide the console output exactly as it would appear. If input is required, simulate reasonable values and show the prompts and responses. Only output the console text.\n\n\`\`\`${safeLanguage}\n${safeCode}\n\`\`\``
      })

      const output = typeof response === "string" ? response : JSON.stringify(response, null, 2)
      setConsoleOutput(output)
      const errorDetected = /error|exception|traceback|undefined|null reference|syntax/i.test(output)
      setHasError(errorDetected)
      if (errorDetected) {
        analyzeDebugInfo(output)
      } else {
        setDebugInfo(null)
        setShowDebugPanel(false)
      }
    } catch (error) {
      const message = `Error: ${error.message || "Failed to execute code."}`
      setConsoleOutput(message)
      setHasError(true)
      analyzeDebugInfo(message)
    } finally {
      setIsRunning(false)
    }
  }

  const handleAutoTest = async () => {
    if (!safeCode.trim()) {
      setConsoleOutput("Error: No code to test")
      setHasError(true)
      return
    }

    setIsTesting(true)
    setConsoleOutput("🧪 Running automated tests...\n\n")

    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `You are a senior engineer creating lightweight tests for the following ${safeLanguage} code. Produce a concise report that lists three targeted test cases (basic, edge, failure) with their status and explanations. Respond in plain text.\n\n\`\`\`${safeLanguage}\n${safeCode}\n\`\`\``
      })
      const output = typeof response === "string" ? response : JSON.stringify(response, null, 2)
      setConsoleOutput(output)
      setHasError(false)
    } catch (error) {
      setConsoleOutput(`Error: ${error.message || "Failed to run tests"}`)
      setHasError(true)
    } finally {
      setIsTesting(false)
    }
  }

  const handleSelectionChange = (selected) => {
    setSelectedCode(selected)
  }

  const handleClearConsole = () => {
    setConsoleOutput("")
    setHasError(false)
  }

  const buildPromptForType = (type) => {
    const scope = selectedCode ? "the selected code block" : "the entire file"
    const workingCode = selectedCode || safeCode
    const baseContext = `File: ${safeFileName}\nLanguage: ${safeLanguage}\nFocus: ${scope}`
    switch (type) {
      case "complete":
        return `${baseContext}\n\nProvide 2-3 high-quality suggestions that continue or finish ${scope}. Each suggestion must be valid ${safeLanguage} code that can be pasted directly without surrounding markdown fences. Return JSON with a \"suggestions\" array.\n\nCode:\n\`\`\`${safeLanguage}\n${workingCode}\n\`\`\``
      case "fix":
        return `${baseContext}\n\nIdentify likely bugs and return 2-3 fixed versions of the code. Each suggestion should include the fully corrected ${safeLanguage} snippet without markdown fences. Focus on reliability and clarity. Return JSON with \"suggestions\" array.\n\nCode:\n\`\`\`${safeLanguage}\n${workingCode}\n\`\`\``
      case "generate":
        return `${baseContext}\n\nUse the existing TODO comments to produce a complete implementation. Provide up to 2 alternatives. Respond as JSON with \"suggestions\" array containing pure ${safeLanguage} code snippets.\n\nCode:\n\`\`\`${safeLanguage}\n${workingCode}\n\`\`\``
      case "comment":
        return `${baseContext}\n\nAdd inline comments that explain the logic. Return 1-2 suggestions where each suggestion is the full code with helpful comments included. Respond as JSON.\n\nCode:\n\`\`\`${safeLanguage}\n${workingCode}\n\`\`\``
      case "explain":
      default:
        return `${baseContext}\n\nExplain what the code does step-by-step in clear paragraphs. Provide a short list of key points. Return JSON with a \"suggestions\" array where each entry is a paragraph of explanation (plain text).\n\nCode:\n\`\`\`${safeLanguage}\n${workingCode}\n\`\`\``
    }
  }

  const fetchAISuggestions = async (type) => {
    const prompt = buildPromptForType(type)
    const response = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: SUGGESTION_SCHEMA
    })

    if (Array.isArray(response?.suggestions)) {
      return response.suggestions.filter(Boolean).map(cleanAISnippet)
    }

    if (Array.isArray(response)) {
      return response.filter(Boolean).map(cleanAISnippet)
    }

    if (typeof response === "string") {
      return [cleanAISnippet(response)]
    }

    return [JSON.stringify(response, null, 2)]
  }

  const handleOpenModal = async (type) => {
    if (!safeCode.trim()) return

    if (type === "improve") {
      setShowRefactorPanel(true)
      return
    }

    const meta = MODAL_COPY[type] || MODAL_COPY.complete
    setAiModalMeta({ ...meta, type })
    setShowAISuggestions(true)
    setIsGeneratingSuggestions(true)
    setAISuggestions([])

    if (type === "fix" && hasError && consoleOutput) {
      analyzeDebugInfo(consoleOutput)
    }

    try {
      const suggestions = await fetchAISuggestions(type)
      setAISuggestions(suggestions)
    } catch (error) {
      console.error("Failed to generate AI suggestions:", error)
      setAISuggestions([`Error: ${error.message || "Failed to generate suggestions"}`])
    } finally {
      setIsGeneratingSuggestions(false)
    }
  }

  const handleApplySuggestion = (suggestion) => {
    if (!suggestion) return
    setCode(suggestion)
    setShowAISuggestions(false)
  }

  const handleApplyRefactor = (refactoredCode) => {
    if (!refactoredCode) return
    setCode(refactoredCode)
    setShowRefactorPanel(false)
  }

  const handleApplyDebugFix = (fixedCode) => {
    if (!fixedCode) return
    setCode(fixedCode)
    setShowDebugPanel(false)
  }

  return (
    <div className="h-screen flex flex-col bg-[#1e1e1e] overflow-hidden">
      <Toolbar
        onRun={handleRun}
        onSave={handleSave}
        fileName={safeFileName}
        onFileNameChange={setFileName}
        isRunning={isRunning}
        isSaving={isSaving}
        hasUnsavedChanges={hasUnsavedChanges}
        extraActions={
          <Button
            onClick={handleAutoTest}
            disabled={isRunning || isTesting || !safeCode.trim()}
            variant="outline"
            size="sm"
            className="gap-2 border-[#3d3d3d] bg-[#252526] text-white hover:bg-[#323335]"
          >
            {isTesting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Testing
              </>
            ) : (
              <>
                <FlaskConical className="w-4 h-4" />
                Auto Test
              </>
            )}
          </Button>
        }
      />

      <div className="flex-1 flex overflow-hidden">
        <div
          className="flex-shrink-0 h-full"
          style={{ width: isLeftCollapsed ? "48px" : `${leftPanelWidth}px` }}
        >
          <FileTree
            files={Array.isArray(files) ? files : []}
            currentFile={currentFile}
            onFileSelect={handleFileSelect}
            onNewFile={handleNewFile}
            onDeleteFile={handleDeleteFile}
            isLoading={false}
            isCollapsed={isLeftCollapsed}
            onToggleCollapse={() => setIsLeftCollapsed((prev) => !prev)}
          />
        </div>

        {!isLeftCollapsed && (
          <div
            onMouseDown={() => setIsResizingLeft(true)}
            className="w-1 cursor-col-resize hover:bg-[#0e639c] transition-colors bg-[#2d2d2d]"
          />
        )}

        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          <div className="flex-1 overflow-hidden">
            <CodeEditor
              code={safeCode}
              onChange={setCode}
              language={safeLanguage}
              onSelectionChange={handleSelectionChange}
            />
          </div>

          {!isConsoleCollapsed && (
            <div
              onMouseDown={() => setIsResizingConsole(true)}
              className="h-1 cursor-row-resize hover:bg-[#0e639c] transition-colors bg-[#2d2d2d]"
            />
          )}

          <div style={{ height: isConsoleCollapsed ? "auto" : `${consolePanelHeight}px` }}>
            <ConsolePanel
              output={consoleOutput}
              isRunning={isRunning}
              hasError={hasError}
              onClear={handleClearConsole}
              isCollapsed={isConsoleCollapsed}
              onToggleCollapse={() => setIsConsoleCollapsed((prev) => !prev)}
            />
          </div>
        </div>

        {!isRightCollapsed && (
          <div
            onMouseDown={() => setIsResizingRight(true)}
            className="w-1 cursor-col-resize hover:bg-[#0e639c] transition-colors bg-[#2d2d2d]"
          />
        )}

        <div
          className="flex-shrink-0 h-full"
          style={{ width: isRightCollapsed ? "48px" : `${rightPanelWidth}px` }}
        >
          <AIPanel
            code={safeCode}
            language={safeLanguage}
            fileName={safeFileName}
            onCodeInsert={setCode}
            isCollapsed={isRightCollapsed}
            onToggleCollapse={() => setIsRightCollapsed((prev) => !prev)}
            onOpenModal={handleOpenModal}
          />
        </div>
      </div>

      {showAISuggestions && (
        <AISuggestionsModal
          title={aiModalMeta.title}
          subtitle={aiModalMeta.subtitle}
          suggestions={aiSuggestions}
          isLoading={isGeneratingSuggestions}
          originalCode={selectedCode || safeCode}
          onClose={() => setShowAISuggestions(false)}
          onApply={handleApplySuggestion}
          singleSuggestion={aiModalMeta.singleSuggestion}
        />
      )}

      {showRefactorPanel && (
        <RefactorPanel
          code={safeCode}
          selectedCode={selectedCode}
          language={safeLanguage}
          onClose={() => setShowRefactorPanel(false)}
          onApplyRefactor={handleApplyRefactor}
        />
      )}

      {showDebugPanel && (
        <DebugPanel
          error={consoleOutput}
          code={safeCode}
          language={safeLanguage}
          onClose={() => setShowDebugPanel(false)}
          onApplyFix={handleApplyDebugFix}
          isAnalyzing={isAnalyzingDebug}
          debugInfo={debugInfo}
        />
      )}
    </div>
  )
}
