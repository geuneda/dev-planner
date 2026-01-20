import { contextBridge, ipcRenderer } from 'electron'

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

const api = {
  getPlansDir: () => ipcRenderer.invoke('get-plans-dir'),
  listFiles: (): Promise<FileInfo[]> => ipcRenderer.invoke('list-files'),
  readFile: (filePath: string): Promise<string | null> => ipcRenderer.invoke('read-file', filePath),
  writeFile: (filePath: string, content: string): Promise<boolean> => ipcRenderer.invoke('write-file', filePath, content),
  createFile: (fileName: string): Promise<CreateFileResult> => ipcRenderer.invoke('create-file', fileName),
  deleteFile: (filePath: string): Promise<boolean> => ipcRenderer.invoke('delete-file', filePath),
}

contextBridge.exposeInMainWorld('electronAPI', api)

declare global {
  interface Window {
    electronAPI: typeof api
  }
}
