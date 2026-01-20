export interface FileInfo {
  name: string
  path: string
  modified: Date
}

export interface CreateFileResult {
  success: boolean
  path?: string
  content?: string
  error?: string
}

export interface ElectronAPI {
  getPlansDir: () => Promise<string>
  listFiles: () => Promise<FileInfo[]>
  readFile: (filePath: string) => Promise<string | null>
  writeFile: (filePath: string, content: string) => Promise<boolean>
  createFile: (fileName: string) => Promise<CreateFileResult>
  deleteFile: (filePath: string) => Promise<boolean>
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
