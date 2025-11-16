import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

// Language detection from file extension
// Language detection from file extension
export function detectLanguageFromFileName(fileName) {
  if (!fileName || typeof fileName !== 'string') return 'javascript';
  
  const ext = fileName.toLowerCase().split('.').pop();
  
  // If no extension, return default
  if (!ext || ext === fileName.toLowerCase()) return 'javascript';
  
  const extensionMap = {
    // JavaScript/TypeScript
    'js': 'javascript',
    'jsx': 'javascript',
    'mjs': 'javascript',
    'cjs': 'javascript',
    'ts': 'typescript',
    'tsx': 'typescript',
    
    // Python
    'py': 'python',
    'pyw': 'python',
    'pyi': 'python',
    
    // Web
    'html': 'html',
    'htm': 'html',
    'css': 'css',
    'scss': 'css',
    'sass': 'css',
    'less': 'css',
    
    // Java
    'java': 'java',
    'class': 'java',
    'jar': 'java',
    
    // C/C++
    'c': 'cpp',
    'cpp': 'cpp',
    'cc': 'cpp',
    'cxx': 'cpp',
    'h': 'cpp',
    'hpp': 'cpp',
    'hxx': 'cpp',
    
    // Go
    'go': 'go',
    
    // Rust
    'rs': 'rust',
    
    // Other
    'json': 'javascript',
    'xml': 'html',
    'yaml': 'python',
    'yml': 'python',
    'sh': 'javascript',
    'bash': 'javascript',
    'zsh': 'javascript',
    'sql': 'javascript',
    'php': 'javascript',
    'rb': 'javascript',
    'swift': 'javascript',
    'kt': 'java',
    'scala': 'java',
    'r': 'python',
    'matlab': 'python',
  };
  
  return extensionMap[ext] || 'javascript';
}

// Language detection from code content (heuristic-based)
export function detectLanguageFromCode(code) {
  if (!code || !code.trim()) return null;
  
  const trimmedCode = code.trim();
  
  // Python indicators
  if (trimmedCode.includes('def ') || trimmedCode.includes('import ') || 
      trimmedCode.includes('print(') || trimmedCode.includes('if __name__') ||
      trimmedCode.startsWith('#') && trimmedCode.includes('python')) {
    return 'python';
  }
  
  // TypeScript indicators
  if (trimmedCode.includes('interface ') || trimmedCode.includes('type ') ||
      trimmedCode.includes(': string') || trimmedCode.includes(': number') ||
      trimmedCode.includes('export interface')) {
    return 'typescript';
  }
  
  // Java indicators
  if (trimmedCode.includes('public class') || trimmedCode.includes('package ') ||
      trimmedCode.includes('System.out.println') || trimmedCode.includes('import java.')) {
    return 'java';
  }
  
  // C++ indicators
  if (trimmedCode.includes('#include') || trimmedCode.includes('std::') ||
      trimmedCode.includes('using namespace') || trimmedCode.includes('int main()')) {
    return 'cpp';
  }
  
  // Go indicators
  if (trimmedCode.includes('package main') || trimmedCode.includes('func main()') ||
      trimmedCode.includes('import "fmt"') || trimmedCode.includes(':= ')) {
    return 'go';
  }
  
  // Rust indicators
  if (trimmedCode.includes('fn main()') || trimmedCode.includes('println!') ||
      trimmedCode.includes('use ') && trimmedCode.includes('::')) {
    return 'rust';
  }
  
  // HTML indicators
  if (trimmedCode.includes('<!DOCTYPE') || trimmedCode.includes('<html') ||
      trimmedCode.includes('<div') || trimmedCode.includes('<body')) {
    return 'html';
  }
  
  // CSS indicators
  if (trimmedCode.includes('{') && trimmedCode.includes('}') && 
      trimmedCode.includes(':') && !trimmedCode.includes('function')) {
    // Could be CSS, but also could be JS object, so check more carefully
    if (trimmedCode.includes('@media') || trimmedCode.includes('@keyframes') ||
        trimmedCode.match(/^\s*[.#]?\w+\s*\{/)) {
      return 'css';
    }
  }
  
  // Default to JavaScript if it looks like JS
  if (trimmedCode.includes('function ') || trimmedCode.includes('const ') ||
      trimmedCode.includes('let ') || trimmedCode.includes('var ') ||
      trimmedCode.includes('console.log') || trimmedCode.includes('=>')) {
    return 'javascript';
  }
  
  return null;
}

