import axios from 'axios'

export const API_BASE_URL = import.meta.env.PROD
  ? ''
  : import.meta.env.VITE_API_BASE_URL || 'http://localhost:45678'

const client = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
})

function extractCommandResult(error) {
  const data = error?.response?.data
  if (data && typeof data.output === 'string') {
    return {
      success: Boolean(data.success),
      output: data.output,
    }
  }
  return {
    success: false,
    output: error?.message || 'Unexpected error communicating with GitPad backend.',
  }
}

async function postGitCommand(endpoint, payload) {
  try {
    const { data } = await client.post(endpoint, payload)
    return data
  } catch (error) {
    return extractCommandResult(error)
  }
}

export const gitpadApi = {
  oauthLoginUrl: `${API_BASE_URL}/api/auth/github/login`,

  async getConfig() {
    const { data } = await client.get('/config')
    return data
  },

  async saveConfig(config) {
    const { data } = await client.post('/config', config)
    return data
  },

  async getGitHubUser() {
    const { data } = await client.get('/github/user')
    return data
  },

  async getRepos() {
    const { data } = await client.get('/repos')
    return Array.isArray(data)
      ? data.map((repo) => ({
          ...repo,
          isLocal: repo.isLocal ?? repo.local ?? false,
        }))
      : []
  },

  async createRepo(payload) {
    const { data } = await client.post('/repos/create', payload)
    return {
      ...data,
      isLocal: data.isLocal ?? data.local ?? true,
    }
  },

  async getCommits(path, search = '') {
    const { data } = await client.get('/git/commits', { params: { path, search } })
    return Array.isArray(data) ? data : []
  },

  squashCommits(path, count, message) {
    return postGitCommand('/git/squash', { path, count, message })
  },

  async getStashes(path) {
    const { data } = await client.get('/git/stashes', { params: { path } })
    return Array.isArray(data) ? data : []
  },

  stashPush(path, message) {
    return postGitCommand('/git/stash', { path, message })
  },

  stashApply(path, index) {
    return postGitCommand('/git/stash-apply', { path, index })
  },

  stashDrop(path, index) {
    return postGitCommand('/git/stash-drop', { path, index })
  },

  pullAll() {
    return postGitCommand('/repos/pull-all', {})
  },

  openSystemTarget(path, target) {
    return postGitCommand('/system/open', { path, target })
  },

  async getActivePorts() {
    const { data } = await client.get('/system/ports')
    return Array.isArray(data) ? data : []
  },

  killPort(pid) {
    return postGitCommand('/system/kill-port', { pid })
  },

  async getBranches(path) {
    const { data } = await client.get('/git/branches', { params: { path } })
    return {
      currentBranch: data?.currentBranch || '',
      branches: Array.isArray(data?.branches) ? data.branches : [],
    }
  },

  quickPush(path, message) {
    return postGitCommand('/git/push', { path, message })
  },

  pull(path) {
    return postGitCommand('/git/pull', { path })
  },

  status(path) {
    return postGitCommand('/git/status', { path })
  },

  cloneRepo(cloneUrl) {
    return postGitCommand('/git/clone', { cloneUrl })
  },

  switchOrCreateBranch(path, name, create = false) {
    return postGitCommand('/git/branch', { path, name, create })
  },

  revertCommit(path, hash) {
    return postGitCommand('/git/revert', { path, hash })
  },

  async pickFolder(initialPath = '') {
    const { data } = await client.post('/system/pick-folder', { initialPath })
    return data
  },

  async shutdownApp() {
    const { data } = await client.post('/system/shutdown')
    return data
  },
}
