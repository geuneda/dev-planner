import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import * as path from 'path'
import * as fs from 'fs'

let mainWindow: BrowserWindow | null = null

const PLANS_DIR = path.join(app.getPath('userData'), 'plans')

// plans 디렉토리 생성
if (!fs.existsSync(PLANS_DIR)) {
  fs.mkdirSync(PLANS_DIR, { recursive: true })
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#1e1e1e',
  })

  if (process.env.NODE_ENV === 'development' || !app.isPackaged) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow()
  }
})

// IPC Handlers
ipcMain.handle('get-plans-dir', () => PLANS_DIR)

ipcMain.handle('list-files', async () => {
  try {
    const files = fs.readdirSync(PLANS_DIR)
      .filter(file => file.endsWith('.md'))
      .map(file => ({
        name: file,
        path: path.join(PLANS_DIR, file),
        modified: fs.statSync(path.join(PLANS_DIR, file)).mtime,
      }))
      .sort((a, b) => b.modified.getTime() - a.modified.getTime())
    return files
  } catch (error) {
    console.error('Error listing files:', error)
    return []
  }
})

ipcMain.handle('read-file', async (_, filePath: string) => {
  try {
    return fs.readFileSync(filePath, 'utf-8')
  } catch (error) {
    console.error('Error reading file:', error)
    return null
  }
})

ipcMain.handle('write-file', async (_, filePath: string, content: string) => {
  try {
    fs.writeFileSync(filePath, content, 'utf-8')
    return true
  } catch (error) {
    console.error('Error writing file:', error)
    return false
  }
})

ipcMain.handle('create-file', async (_, fileName: string) => {
  try {
    const filePath = path.join(PLANS_DIR, fileName.endsWith('.md') ? fileName : `${fileName}.md`)
    if (fs.existsSync(filePath)) {
      return { success: false, error: '같은 이름의 파일이 이미 존재합니다.' }
    }
    const initialContent = `# ${fileName.replace('.md', '')}\n\n## 개요\n\n\n## 기능 목록\n\n\n## 기술 스택\n\n\n## 구현 계획\n\n`
    fs.writeFileSync(filePath, initialContent, 'utf-8')
    return { success: true, path: filePath, content: initialContent }
  } catch (error) {
    console.error('Error creating file:', error)
    return { success: false, error: String(error) }
  }
})

ipcMain.handle('delete-file', async (_, filePath: string) => {
  try {
    const result = await dialog.showMessageBox(mainWindow!, {
      type: 'warning',
      buttons: ['취소', '삭제'],
      defaultId: 0,
      cancelId: 0,
      title: '파일 삭제',
      message: '정말로 이 파일을 삭제하시겠습니까?',
      detail: '이 작업은 되돌릴 수 없습니다.',
    })

    if (result.response === 1) {
      fs.unlinkSync(filePath)
      return true
    }
    return false
  } catch (error) {
    console.error('Error deleting file:', error)
    return false
  }
})
