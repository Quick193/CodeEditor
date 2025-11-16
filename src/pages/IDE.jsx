import { useState, useEffect, useCallback, useRef } from "react";
import { Loader2, FlaskConical, Sparkles, Play, Save, FileCode, Terminal, CheckCircle2, XCircle, Trash2, ChevronDown, X, AlertTriangle, Lightbulb, Wand2, TrendingUp, ArrowRight, AlertCircle, Code, Zap, Send, Bot, User, MessageSquare, ChevronRight, ChevronLeft, Folder, Plus, File } from "lucide-react";

// Simulated API client
const mockAPI = {
  files: [],
  conversations: [],
  
  async listFiles() {
    const stored = localStorage.getItem('ide_files');
    this.files = stored ? JSON.parse(stored) : [];
    return this.files;
  },
  
  async createFile(data) {
    const newFile = {
      ...data,
      id: `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      created_date: new Date().toISOString(),
      updated_date: new Date().toISOString(),
    };
    this.files.push(newFile);
    localStorage.setItem('ide_files', JSON.stringify(this.files));
    return newFile;
  },
  
  async updateFile(id, data) {
    const index = this.files.findIndex(f => f.id === id);
    if (index !== -1) {
      this.files[index] = {
        ...this.files[index],
        ...data,
        updated_date: new Date().toISOString(),
      };
      localStorage.setItem('ide_files', JSON.stringify(this.files));
      return this.files[index];
    }
    throw new Error('File not found');
  },
  
  async deleteFile(id) {
    this.files = this.files.filter(f => f.id !== id);
    localStorage.setItem('ide_files', JSON.stringify(this.files));
    return { id };
  },
  
  async generateAI(prompt) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return `AI Response: This is a simulated response to: ${prompt.substring(0, 50)}...`;
  }
};

// Utility functions
function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

function detectLanguageFromFileName(fileName) {
  if (!fileName || typeof fileName !== 'string') return 'javascript';
  const ext = fileName.toLowerCase().split('.').pop();
  const map = {
    'js': 'javascript', 'jsx': 'javascript', 'ts': 'typescript', 'tsx': 'typescript',
    'py': 'python', 'html': 'html', 'css': 'css', 'java': 'java',
    'cpp': 'cpp', 'c': 'cpp', 'go': 'go', 'rs': 'rust'
  };
  return map[ext] || 'javascript';
}

// Button Component
function Button({ children, onClick, disabled, variant = 'default', size = 'default', className = '', ...props }) {
  const baseStyles = "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50";
  const variants = {
    default: "bg-blue-600 text-white hover:bg-blue-700",
    outline: "border border-gray-600 bg-gray-700 text-white hover:bg-gray-600",
    ghost: "hover:bg-gray-700 text-gray-300"
  };
  const sizes = {
    default: "h-10 px-4 py-2",
    sm: "h-9 px-3 text-xs",
    icon: "h-10 w-10"
  };
  
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </button>
  );
}

// Badge Component
function Badge({ children, variant = 'default', className = '' }) {
  const variants = {
    default: "bg-blue-600 text-white",
    outline: "border border-blue-500 text-blue-400"
  };
  
  return (
    <div className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold", variants[variant], className)}>
      {children}
    </div>
  );
}

// Input Component
function Input({ value, onChange, placeholder, className = '', ...props }) {
  return (
    <input
      type="text"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={cn("flex h-10 w-full rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-sm text-white placeholder:text-gray-400 focus:border-blue-500 focus:outline-none", className)}
      {...props}
    />
  );
}

// Textarea Component
function Textarea({ value, onChange, placeholder, className = '', ...props }) {
  return (
    <textarea
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={cn("flex min-h-[80px] w-full rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-sm text-white placeholder:text-gray-400 focus:border-blue-500 focus:outline-none resize-none", className)}
      {...props}
    />
  );
}

// ScrollArea Component
function ScrollArea({ children, className = '' }) {
  return (
    <div className={cn("overflow-auto", className)}>
      {children}
    </div>
  );
}

// Card Component
function Card({ children, onClick, className = '' }) {
  return (
    <div onClick={onClick} className={cn("rounded-lg border bg-gray-800 border-gray-700 p-4", className)}>
      {children}
    </div>
  );
}

// Select Component
function Select({ value, onValueChange, children }) {
  return (
    <select
      value={value}
      onChange={(e) => onValueChange(e.target.value)}
      className="flex h-10 w-full rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
    >
      {children}
    </select>
  );
}

function SelectItem({ value, children }) {
  return <option value={value}>{children}</option>;
}

// Dialog Component
function Dialog({ open, onOpenChange, children }) {
  if (!open) return null;
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/80" onClick={() => onOpenChange(false)} />
      <div className="relative z-50 bg-gray-800 border border-gray-700 rounded-lg p-6 max-w-md w-full mx-4">
        {children}
      </div>
    </div>
  );
}

function DialogHeader({ children }) {
  return <div className="mb-4">{children}</div>;
}

function DialogTitle({ children }) {
  return <h2 className="text-lg font-semibold text-white">{children}</h2>;
}

function DialogDescription({ children }) {
  return <p className="text-sm text-gray-400 mt-2">{children}</p>;
}

function DialogFooter({ children }) {
  return <div className="flex justify-end gap-2 mt-4">{children}</div>;
}

// Alert Dialog
function AlertDialog({ open, onOpenChange, children }) {
  if (!open) return null;
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/80" onClick={() => onOpenChange(false)} />
      <div className="relative z-50 bg-gray-800 border border-gray-700 rounded-lg p-6 max-w-md w-full mx-4">
        {children}
      </div>
    </div>
  );
}

function AlertDialogHeader({ children }) {
  return <div className="mb-4">{children}</div>;
}

function AlertDialogTitle({ children }) {
  return <h2 className="text-lg font-semibold text-white">{children}</h2>;
}

function AlertDialogDescription({ children }) {
  return <p className="text-sm text-gray-400 mt-2">{children}</p>;
}

function AlertDialogFooter({ children }) {
  return <div className="flex justify-end gap-2 mt-4">{children}</div>;
}

function AlertDialogCancel({ onClick, children }) {
  return <Button variant="outline" onClick={onClick}>{children}</Button>;
}

function AlertDialogAction({ onClick, children, className = '' }) {
  return <Button onClick={onClick} className={className}>{children}</Button>;
}

// Toolbar Component
function Toolbar({ onRun, onSave, fileName, onFileNameChange, isRunning, isSaving, hasUnsavedChanges, extraActions }) {
  return (
    <div className="h-14 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-4">
      <div className="flex items-center gap-3">
        <FileCode className="w-4 h-4 text-blue-400" />
        <Input
          value={fileName}
          onChange={(e) => onFileNameChange(e.target.value)}
          className="w-48"
          placeholder="Untitled"
        />
        {hasUnsavedChanges && (
          <Badge variant="outline" className="border-yellow-500 text-yellow-500">
            Unsaved
          </Badge>
        )}
      </div>
      <div className="flex items-center gap-2">
        {extraActions}
        <Button onClick={onRun} disabled={isRunning || isSaving} size="sm">
          {isRunning ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
              Running
            </>
          ) : (
            <>
              <Play className="w-4 h-4 mr-2" />
              Run Code
            </>
          )}
        </Button>
        <Button onClick={onSave} disabled={isRunning || isSaving || !hasUnsavedChanges} variant="outline" size="sm">
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
              Saving
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Save
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

// CodeEditor Component
function CodeEditor({ code, onChange, language, onSelectionChange }) {
  const textareaRef = useRef(null);
  const lineNumbersRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  }, [code]);

  const handleScroll = () => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const handleSelectionChange = () => {
    if (textareaRef.current && onSelectionChange) {
      const start = textareaRef.current.selectionStart;
      const end = textareaRef.current.selectionEnd;
      if (start !== end) {
        const selectedText = code.substring(start, end);
        onSelectionChange(selectedText, start, end);
      } else {
        onSelectionChange(null, start, end);
      }
    }
  };

  const handleKeyDown = (e) => {
    const textarea = e.target;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    if (e.key === 'Tab') {
      e.preventDefault();
      const newCode = code.substring(0, start) + '  ' + code.substring(end);
      onChange(newCode);
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 2;
      }, 0);
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      const currentLineStart = code.lastIndexOf('\n', start - 1) + 1;
      const currentLine = code.substring(currentLineStart, start);
      const indent = currentLine.match(/^\s*/)?.[0] || '';
      const extraIndent = /[{\[(]\s*$/.test(currentLine.trim()) ? '  ' : '';
      const newCode = code.substring(0, start) + '\n' + indent + extraIndent + code.substring(end);
      onChange(newCode);
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 1 + indent.length + extraIndent.length;
      }, 0);
      return;
    }

    const pairs = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };
    if (pairs[e.key] && start === end) {
      const nextChar = code[start];
      if (nextChar === pairs[e.key]) {
        e.preventDefault();
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = start + 1;
        }, 0);
        return;
      }
      
      if ((e.key === '"' || e.key === "'") && start > 0) {
        const beforeCursor = code.substring(0, start);
        const quoteCount = (beforeCursor.match(new RegExp(e.key === '"' ? '"' : "'", 'g')) || []).length;
        if (quoteCount % 2 === 1) return;
      }
      
      e.preventDefault();
      const newCode = code.substring(0, start) + e.key + pairs[e.key] + code.substring(end);
      onChange(newCode);
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 1;
      }, 0);
    }
  };

  const lineNumbers = Array.from({ length: Math.max(code.split('\n').length, 20) }, (_, i) => i + 1);

  return (
    <div className="flex h-full bg-gray-900 overflow-hidden">
      <div 
        ref={lineNumbersRef}
        className="bg-gray-900 text-gray-500 text-right pr-3 pl-4 py-4 select-none border-r border-gray-800 font-mono text-sm leading-6 overflow-hidden"
        style={{ width: '50px' }}
      >
        {lineNumbers.map(num => (
          <div key={num} className="h-6">{num}</div>
        ))}
      </div>
      <div className="flex-1 overflow-auto relative">
        <textarea
          ref={textareaRef}
          value={code}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onScroll={handleScroll}
          onMouseUp={handleSelectionChange}
          onKeyUp={handleSelectionChange}
          className="w-full h-full p-4 bg-transparent text-white font-mono text-sm leading-6 resize-none focus:outline-none absolute inset-0"
          style={{ caretColor: 'white', tabSize: 2, minHeight: '100%' }}
          placeholder="// Start typing your code here..."
          spellCheck="false"
        />
      </div>
    </div>
  );
}

// ConsolePanel Component
function ConsolePanel({ output, isRunning, hasError, onClear, isCollapsed, onToggleCollapse }) {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current && output) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [output]);

  if (isCollapsed) {
    return (
      <div className="h-10 bg-gray-800 border-t border-gray-700 flex items-center justify-between px-4 cursor-pointer" onClick={onToggleCollapse}>
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-green-400" />
          <span className="text-sm text-white font-medium">Console Output</span>
          {output && !hasError && <CheckCircle2 className="w-4 h-4 text-green-500" />}
          {hasError && <XCircle className="w-4 h-4 text-red-500" />}
        </div>
        <ChevronDown className="w-4 h-4 text-gray-400 rotate-180" />
      </div>
    );
  }

  return (
    <div className="h-full bg-gray-900 border-t border-gray-700 flex flex-col">
      <div className="h-10 bg-gray-800 border-b border-gray-700 flex items-center justify-between px-4 cursor-pointer" onClick={onToggleCollapse}>
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-green-400" />
          <span className="text-sm text-white font-medium">Console Output</span>
          {isRunning && <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />}
          {!isRunning && output && !hasError && <CheckCircle2 className="w-4 h-4 text-green-500" />}
          {!isRunning && hasError && <XCircle className="w-4 h-4 text-red-500" />}
        </div>
        <div className="flex items-center gap-1">
          {output && !isRunning && (
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                onClear();
              }}
              className="h-6 w-6"
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          )}
          <ChevronDown className="w-4 h-4 text-gray-400" />
        </div>
      </div>
      
      <ScrollArea className="flex-1">
        <div ref={scrollRef} className="p-4 font-mono text-sm h-full overflow-auto">
          {isRunning ? (
            <div className="flex items-center gap-2 text-blue-400">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Running code...</span>
            </div>
          ) : output ? (
            <pre className={`whitespace-pre-wrap break-words ${hasError ? 'text-red-400' : 'text-gray-300'}`}>
              {output}
            </pre>
          ) : (
            <div className="text-gray-500 italic flex flex-col items-center justify-center py-8">
              <Terminal className="w-8 h-8 mb-2 opacity-50" />
              <p>Click "Run Code" to execute your program</p>
              <p className="text-xs mt-1">Output will appear here</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

// FileTree Component
function FileTree({ files, currentFile, onFileSelect, onNewFile, onDeleteFile, isLoading, isCollapsed, onToggleCollapse }) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [fileToDelete, setFileToDelete] = useState(null);
  const [newFileName, setNewFileName] = useState('');
  const [newFileLanguage, setNewFileLanguage] = useState('javascript');

  const LANGUAGE_CONFIG = {
    javascript: { ext: '.js', template: '// JavaScript file\nconsole.log("Hello, World!");\n', color: '#f7df1e' },
    typescript: { ext: '.ts', template: '// TypeScript file\nconsole.log("Hello, World!");\n', color: '#3178c6' },
    python: { ext: '.py', template: '# Python file\nprint("Hello, World!")\n', color: '#3776ab' },
    html: { ext: '.html', template: '<!DOCTYPE html>\n<html>\n<body>\n  <h1>Hello World</h1>\n</body>\n</html>', color: '#e34c26' },
    css: { ext: '.css', template: '/* CSS file */\nbody {\n  margin: 0;\n}\n', color: '#264de4' },
  };

  const handleDelete = (file, e) => {
    e.stopPropagation();
    setFileToDelete(file);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (fileToDelete) {
      onDeleteFile(fileToDelete.id);
    }
    setDeleteDialogOpen(false);
    setFileToDelete(null);
  };

  const handleCreateFile = () => {
    if (!newFileLanguage) return;
    
    const config = LANGUAGE_CONFIG[newFileLanguage];
    if (!config) return;
    
    const fileName = newFileName.trim() || `untitled${config.ext}`;
    const finalFileName = fileName.includes('.') ? fileName : fileName + config.ext;
    
    const isDuplicate = files.some(file => file.name === finalFileName);
    if (isDuplicate) {
      const baseName = finalFileName.substring(0, finalFileName.lastIndexOf('.'));
      const extension = finalFileName.substring(finalFileName.lastIndexOf('.'));
      let counter = 1;
      let uniqueName = `${baseName}_${counter}${extension}`;
      while (files.some(file => file.name === uniqueName)) {
        counter++;
        uniqueName = `${baseName}_${counter}${extension}`;
      }
      onNewFile({
        name: uniqueName,
        language: newFileLanguage,
        content: config.template
      });
    } else {
      onNewFile({
        name: finalFileName,
        language: newFileLanguage,
        content: config.template
      });
    }
    
    setCreateDialogOpen(false);
    setNewFileName('');
    setNewFileLanguage('javascript');
  };

  const getLanguageColor = (language) => {
    return LANGUAGE_CONFIG[language]?.color || '#858585';
  };

  const sortedFiles = [...files].sort((a, b) => a.name.localeCompare(b.name));

  if (isCollapsed) {
    return (
      <div className="w-10 bg-gray-800 border-r border-gray-700 flex flex-col items-center py-2">
        <Button variant="ghost" size="icon" onClick={onToggleCollapse} className="h-8 w-8">
          <ChevronLeft className="w-4 h-4 rotate-180" />
        </Button>
        <div className="mt-4 text-gray-400 text-xs transform rotate-90 whitespace-nowrap">Files</div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 border-r border-gray-700 flex flex-col overflow-hidden">
      <div className="h-10 bg-gray-700 border-b border-gray-600 flex items-center justify-between px-3">
        <div className="flex items-center gap-2">
          <Folder className="w-4 h-4 text-purple-400" />
          <span className="text-white text-sm font-medium">Files</span>
          {files.length > 0 && (
            <span className="text-gray-400 text-xs">({files.length})</span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => setCreateDialogOpen(true)} className="h-7 w-7" title="Create new file">
            <Plus className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onToggleCollapse} className="h-7 w-7">
            <ChevronLeft className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
          </div>
        ) : files.length === 0 ? (
          <div className="p-4 text-center">
            <File className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400 text-sm mb-1">No files yet</p>
            <p className="text-gray-500 text-xs">Click + to create your first file</p>
          </div>
        ) : (
          <div className="p-2">
            {sortedFiles.map((file) => (
              <div
                key={file.id}
                onClick={() => onFileSelect(file)}
                className={`flex items-center justify-between px-3 py-2 rounded cursor-pointer group transition-all ${
                  currentFile?.id === file.id ? 'bg-gray-700' : 'hover:bg-gray-700/50'
                }`}
              >
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <FileCode className="w-4 h-4" style={{ color: getLanguageColor(file.language) }} />
                  <span className="text-white text-sm truncate">{file.name}</span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => handleDelete(file, e)}
                  className="h-6 w-6 opacity-0 group-hover:opacity-100"
                  title="Delete file"
                >
                  <TrashIcon className="w-3 h-3 text-red-400" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogHeader>
          <DialogTitle>Create New File</DialogTitle>
          <DialogDescription>Choose a language and enter a file name</DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-white text-sm">Language</label>
            <Select value={newFileLanguage} onValueChange={setNewFileLanguage}>
              {Object.entries(LANGUAGE_CONFIG).map(([lang, config]) => (
                <SelectItem key={lang} value={lang}>
                  {lang.charAt(0).toUpperCase() + lang.slice(1)} ({config.ext})
                </SelectItem>
              ))}
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-white text-sm">File Name</label>
            <Input
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              placeholder={`example${LANGUAGE_CONFIG[newFileLanguage].ext}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateFile();
              }}
              autoFocus
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => {
            setCreateDialogOpen(false);
            setNewFileName('');
          }}>
            Cancel
          </Button>
          <Button onClick={handleCreateFile}>
            Create File
          </Button>
        </DialogFooter>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete File?</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete "{fileToDelete?.name}"? This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => setDeleteDialogOpen(false)}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialog>
    </div>
  );
}

// AIPanel Component (Simplified)
function AIPanel({ code, language, fileName, onCodeInsert, isCollapsed, onToggleCollapse, onOpenModal }) {
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I\'m your AI coding assistant. How can I help you today?' }
  ]);

  const sendMessage = async () => {
    if (!chatInput.trim()) return;
    
    const userMessage = { role: 'user', content: chatInput };
    setMessages([...messages, userMessage]);
    setChatInput('');
    
    setTimeout(() => {
      const aiMessage = { role: 'assistant', content: `I understand you're asking about: "${chatInput.substring(0, 50)}...". This is a demo response.` };
      setMessages(prev => [...prev, aiMessage]);
    }, 1000);
  };

  if (isCollapsed) {
    return (
      <div className="w-10 bg-gray-800 border-l border-gray-700 flex flex-col items-center py-2">
        <Button variant="ghost" size="icon" onClick={onToggleCollapse} className="h-8 w-8">
          <ChevronRight className="w-4 h-4 rotate-180" />
        </Button>
        <div className="mt-4 text-gray-400 text-xs transform rotate-90 whitespace-nowrap">AI</div>
      </div>
    );
  }

  return (
    <div className="h-full bg-gray-900 border-l border-gray-700 flex flex-col">
      <div className="h-10 bg-gray-800 border-b border-gray-700 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-purple-400" />
          <span className="text-sm text-white font-medium">AI Copilot</span>
        </div>
        <Button variant="ghost" size="icon" onClick={onToggleCollapse} className="h-6 w-6">
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>

      <div className="p-4 space-y-2 border-b border-gray-700">
        <Button onClick={() => onOpenModal('complete')} disabled={!code} className="w-full justify-start" size="sm">
          <Sparkles className="w-4 h-4 mr-2" />
          Complete Code
        </Button>
        <Button onClick={() => onOpenModal('improve')} disabled={!code} variant="outline" className="w-full justify-start" size="sm">
          <Wand2 className="w-4 h-4 mr-2" />
          Improve Code
        </Button>
        <Button onClick={() => onOpenModal('fix')} disabled={!code} variant="outline" className="w-full justify-start" size="sm">
          <AlertCircle className="w-4 h-4 mr-2" />
          Fix Bugs
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-2 mb-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'assistant' && (
                <div className="h-6 w-6 rounded-lg bg-purple-400/20 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-3 h-3 text-purple-400" />
                </div>
              )}
              <div className={`rounded-lg px-3 py-2 max-w-[80%] ${
                msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-800 border border-gray-700 text-gray-200'
              }`}>
                <p className="text-xs leading-relaxed">{msg.content}</p>
              </div>
              {msg.role === 'user' && (
                <div className="h-6 w-6 rounded-lg bg-blue-400/20 flex items-center justify-center flex-shrink-0">
                  <User className="w-3 h-3 text-blue-400" />
                </div>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>

      <div className="p-3 border-t border-gray-700">
        <div className="flex gap-2">
          <Textarea
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder={code ? "Ask about your code..." : "Write code first..."}
            className="flex-1 min-h-[40px] max-h-[80px]"
          />
          <Button onClick={sendMessage} disabled={!chatInput.trim()} size="icon" className="self-end h-10 w-10">
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

// Main IDE Component
export default function IDE() {
  const [files, setFiles] = useState([]);
  const [currentFile, setCurrentFile] = useState(null);
  const [code, setCode] = useState('');
  const [originalCode, setOriginalCode] = useState('');
  const [fileName, setFileName] = useState('main.js');
  const [language, setLanguage] = useState('javascript');
  const [consoleOutput, setConsoleOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [selectedCode, setSelectedCode] = useState(null);
  
  const [leftPanelWidth, setLeftPanelWidth] = useState(256);
  const [rightPanelWidth, setRightPanelWidth] = useState(384);
  const [consolePanelHeight, setConsolePanelHeight] = useState(200);
  const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
  const [isRightCollapsed, setIsRightCollapsed] = useState(false);
  const [isConsoleCollapsed, setIsConsoleCollapsed] = useState(false);
  const [isResizingLeft, setIsResizingLeft] = useState(false);
  const [isResizingRight, setIsResizingRight] = useState(false);
  const [isResizingConsole, setIsResizingConsole] = useState(false);

  const [showAIModal, setShowAIModal] = useState(false);
  const [aiModalType, setAIModalType] = useState(null);
  const [aiSuggestions, setAISuggestions] = useState([]);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  useEffect(() => {
    loadFiles();
  }, []);

  useEffect(() => {
    const detectedLang = detectLanguageFromFileName(fileName);
    if (detectedLang && detectedLang !== language) {
      setLanguage(detectedLang);
    }
  }, [fileName]);

  useEffect(() => {
    if (files.length > 0 && !currentFile) {
      const file = files[0];
      setCurrentFile(file);
      setCode(file.content);
      setOriginalCode(file.content);
      setFileName(file.name);
      setLanguage(file.language);
    }
  }, [files, currentFile]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isResizingLeft) {
        setLeftPanelWidth(Math.max(200, Math.min(600, e.clientX)));
      }
      if (isResizingRight) {
        setRightPanelWidth(Math.max(300, Math.min(800, window.innerWidth - e.clientX)));
      }
      if (isResizingConsole) {
        setConsolePanelHeight(Math.max(100, Math.min(600, window.innerHeight - e.clientY - 56)));
      }
    };

    const handleMouseUp = () => {
      setIsResizingLeft(false);
      setIsResizingRight(false);
      setIsResizingConsole(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    if (isResizingLeft || isResizingRight || isResizingConsole) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      if (isResizingConsole) {
        document.body.style.cursor = 'row-resize';
      } else {
        document.body.style.cursor = 'col-resize';
      }
      document.body.style.userSelect = 'none';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizingLeft, isResizingRight, isResizingConsole]);

  const loadFiles = async () => {
    try {
      const loadedFiles = await mockAPI.listFiles();
      setFiles(loadedFiles);
    } catch (error) {
      console.error('Failed to load files:', error);
    }
  };

  const handleFileSelect = (file) => {
    setCurrentFile(file);
    setCode(file.content);
    setOriginalCode(file.content);
    setFileName(file.name);
    setLanguage(file.language);
    setConsoleOutput('');
    setHasError(false);
    setSelectedCode(null);
  };

  const handleNewFile = async (fileData) => {
    try {
      const newFile = await mockAPI.createFile(fileData);
      await loadFiles();
      setCurrentFile(newFile);
      setCode(newFile.content);
      setOriginalCode(newFile.content);
      setFileName(newFile.name);
      setLanguage(newFile.language);
    } catch (error) {
      console.error('Failed to create file:', error);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (currentFile) {
        await mockAPI.updateFile(currentFile.id, {
          name: fileName,
          language: language,
          content: code
        });
      } else {
        await mockAPI.createFile({
          name: fileName,
          language: language,
          content: code,
          description: 'Code file'
        });
      }
      await loadFiles();
      setOriginalCode(code);
      setConsoleOutput('✅ File saved successfully!');
      setHasError(false);
    } catch (error) {
      console.error('Failed to save file:', error);
      setConsoleOutput('❌ Failed to save file');
      setHasError(true);
    }
    setIsSaving(false);
  };

  const handleRun = async () => {
    if (!code.trim()) {
      setConsoleOutput('Error: No code to execute');
      setHasError(true);
      return;
    }

    setIsRunning(true);
    setHasError(false);
    setConsoleOutput('Running code...\n');

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockOutput = `Executing ${language} code...\n\nOutput:\n${code.includes('print') || code.includes('console.log') ? 'Hello, World!' : 'Code executed successfully'}\n\nExecution completed in 0.15s`;
      
      setConsoleOutput(mockOutput);
      setHasError(false);
    } catch (error) {
      setConsoleOutput(`Error: ${error.message}`);
      setHasError(true);
    }

    setIsRunning(false);
  };

  const handleAutoTest = async () => {
    if (!code.trim()) {
      setConsoleOutput('Error: No code to test');
      setHasError(true);
      return;
    }

    setIsTesting(true);
    setConsoleOutput('🧪 Running automated tests...\n\n');

    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const testOutput = `📋 CODE ANALYSIS:
The code appears to be a ${language} program.

🧪 TEST CASES:
Test 1: Basic functionality
Status: ✅ PASS

Test 2: Edge cases
Status: ✅ PASS

Test 3: Error handling
Status: ✅ PASS

✨ All tests passed! Code looks good.`;
      
      setConsoleOutput(testOutput);
      setHasError(false);
    } catch (error) {
      setConsoleOutput(`Error: ${error.message}`);
      setHasError(true);
    }

    setIsTesting(false);
  };

  const handleDeleteFile = async (id) => {
    try {
      await mockAPI.deleteFile(id);
      await loadFiles();
      
      if (currentFile && currentFile.id === id) {
        const remainingFiles = files.filter(f => f.id !== id);
        if (remainingFiles.length > 0) {
          handleFileSelect(remainingFiles[0]);
        } else {
          setCurrentFile(null);
          setCode('');
          setOriginalCode('');
          setFileName('main.js');
          setLanguage('javascript');
          setConsoleOutput('');
        }
      }
    } catch (error) {
      console.error('Failed to delete file:', error);
    }
  };

  const handleOpenAIModal = async (type) => {
    setAIModalType(type);
    setShowAIModal(true);
    setIsGeneratingAI(true);
    setAISuggestions([]);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const mockSuggestions = [
        `// AI-generated ${type} suggestion 1\n${code}\n// Improved version`,
        `// AI-generated ${type} suggestion 2\n${code}\n// Alternative approach`,
        `// AI-generated ${type} suggestion 3\n${code}\n// Optimized version`
      ];
      
      setAISuggestions(mockSuggestions);
    } catch (error) {
      console.error('Failed to generate AI suggestions:', error);
      setAISuggestions(['Error: Failed to generate suggestions']);
    }
    
    setIsGeneratingAI(false);
  };

  const handleSelectionChange = (selected) => {
    setSelectedCode(selected);
  };

  const handleClearConsole = () => {
    setConsoleOutput('');
    setHasError(false);
  };

  const hasUnsavedChanges = code !== originalCode || fileName !== currentFile?.name;

  return (
    <div className="h-screen flex flex-col bg-gray-900 overflow-hidden">
      <Toolbar
        onRun={handleRun}
        onSave={handleSave}
        fileName={fileName}
        onFileNameChange={setFileName}
        isRunning={isRunning}
        isSaving={isSaving}
        hasUnsavedChanges={hasUnsavedChanges}
        extraActions={
          <Button
            onClick={handleAutoTest}
            disabled={isRunning || isTesting || !code}
            variant="outline"
            size="sm"
          >
            {isTesting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Testing
              </>
            ) : (
              <>
                <FlaskConical className="w-4 h-4 mr-2" />
                Auto Test
              </>
            )}
          </Button>
        }
      />

      <div className="flex-1 flex overflow-hidden">
        <div style={{ width: isLeftCollapsed ? 'auto' : `${leftPanelWidth}px` }}>
          <FileTree
            files={files}
            currentFile={currentFile}
            onFileSelect={handleFileSelect}
            onNewFile={handleNewFile}
            onDeleteFile={handleDeleteFile}
            isLoading={false}
            isCollapsed={isLeftCollapsed}
            onToggleCollapse={() => setIsLeftCollapsed(!isLeftCollapsed)}
          />
        </div>

        {!isLeftCollapsed && (
          <div
            onMouseDown={() => setIsResizingLeft(true)}
            className="w-1 cursor-col-resize hover:bg-blue-500 transition-colors bg-gray-700"
          />
        )}

        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          <div className="flex-1 overflow-hidden">
            <CodeEditor
              code={code}
              onChange={setCode}
              language={language}
              onSelectionChange={handleSelectionChange}
            />
          </div>

          {!isConsoleCollapsed && (
            <div
              onMouseDown={() => setIsResizingConsole(true)}
              className="h-1 cursor-row-resize hover:bg-blue-500 transition-colors bg-gray-700"
            />
          )}

          <div style={{ height: isConsoleCollapsed ? 'auto' : `${consolePanelHeight}px` }}>
            <ConsolePanel
              output={consoleOutput}
              isRunning={isRunning}
              hasError={hasError}
              onClear={handleClearConsole}
              isCollapsed={isConsoleCollapsed}
              onToggleCollapse={() => setIsConsoleCollapsed(!isConsoleCollapsed)}
            />
          </div>
        </div>

        {!isRightCollapsed && (
          <div
            onMouseDown={() => setIsResizingRight(true)}
            className="w-1 cursor-col-resize hover:bg-blue-500 transition-colors bg-gray-700"
          />
        )}

        <div style={{ width: isRightCollapsed ? 'auto' : `${rightPanelWidth}px` }}>
          <AIPanel
            code={code}
            language={language}
            fileName={fileName}
            onCodeInsert={setCode}
            isCollapsed={isRightCollapsed}
            onToggleCollapse={() => setIsRightCollapsed(!isRightCollapsed)}
            onOpenModal={handleOpenAIModal}
          />
        </div>
      </div>

      {showAIModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-800 border-2 border-blue-500 rounded-lg max-w-4xl w-full max-h-[90vh] flex flex-col">
            <div className="bg-gray-700 border-b border-gray-600 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-400" />
                <div>
                  <h2 className="text-lg font-semibold text-white">AI {aiModalType?.toUpperCase()}</h2>
                  <p className="text-xs text-gray-400">AI-powered code suggestions</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setShowAIModal(false)}>
                <X className="w-5 h-5" />
              </Button>
            </div>

            <div className="flex-1 overflow-hidden p-6">
              {isGeneratingAI ? (
                <div className="flex flex-col items-center justify-center h-full">
                  <Loader2 className="w-16 h-16 text-blue-400 animate-spin mb-4" />
                  <p className="text-white text-sm">AI is processing...</p>
                </div>
              ) : aiSuggestions.length > 0 ? (
                <ScrollArea className="h-full">
                  <div className="space-y-4">
                    {aiSuggestions.map((suggestion, index) => (
                      <Card key={index} className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <Badge>Option #{index + 1}</Badge>
                          <Button
                            size="sm"
                            onClick={() => {
                              setCode(suggestion);
                              setShowAIModal(false);
                            }}
                          >
                            <CheckCircle2 className="w-4 h-4 mr-2" />
                            Apply
                          </Button>
                        </div>
                        <pre className="text-xs text-gray-300 bg-gray-900 p-3 rounded overflow-x-auto">
                          {suggestion}
                        </pre>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              ) : (
                <div className="flex flex-col items-center justify-center h-full">
                  <Sparkles className="w-16 h-16 text-gray-600 mb-4" />
                  <p className="text-gray-400 text-sm">No suggestions available</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}