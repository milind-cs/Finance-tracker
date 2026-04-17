import axios from 'axios'

const client = axios.create({ baseURL: '/api' })

client.interceptors.request.use((config) => {
  if (config.params) {
    Object.keys(config.params).forEach((k) => {
      if (config.params[k] === undefined || config.params[k] === '') {
        delete config.params[k]
      }
    })
  }
  return config
})

client.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error('[API]', err.response?.data || err.message)
    return Promise.reject(err)
  }
)

export default client
