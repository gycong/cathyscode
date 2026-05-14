import Axios from 'axios'
import ReactDom from 'react-dom'
import { Spin, message } from 'antd'

export const axios = Axios.create({
  timeout: 600000,
  baseURL: process.env.REACT_APP_BASE_URL || ``,
})

axios.interceptors.response.use(
  response => {
    console.log(`[RESP]`, response.data)
    return response
  },
  error => {
    console.error(error.toJSON())
    return {
      error: error.toJSON(),
    }
  }
)

export const httpReqest = Axios.create({
  timeout: 600000,
  baseURL: process.env.REACT_APP_BASE_URL || ``,
})

let requestCount = 0

export function showLoading() {
  const loadingDom = document.getElementById('loading')
  if (!loadingDom) {
    const dom = document.createElement('div')
    dom.id = 'loading'
    dom.setAttribute(
      'style',
      `
            position: fixed;
            width: 100%;
            height: 100%;
            top: 0;
            bottom: 0;
            left: 0;
            right: 0;
            background: rgba(255, 255, 255, .7);
            z-index: 9999;display: flex;justify-content: center;align-items: center;`
    )
    document.body.appendChild(dom)
    ReactDom.render(<Spin size="large" />, dom)
  }
  requestCount++
}

export function hideLoading() {
  requestCount--
  const loadingDom = document.getElementById('loading')
  if (requestCount < 1 && loadingDom) {
    document.body.removeChild(loadingDom)
  }
}

// 预请求拦截器
httpReqest.interceptors.request.use(config => {
  if (config.showLoading) {
    showLoading()
  }
  console.log(`[REQ]`, config)
  const userInfo = JSON.parse(localStorage.getItem('user') || '0')
  if (userInfo) {
    config.headers.Token = `${userInfo.token}`
  }
  return config
})

// 响应拦截器（处理错误）
httpReqest.interceptors.response.use(
  response => {
    hideLoading()
    console.log(`[RESP]`, response.data)
    return response.data
  },
  error => {
    hideLoading()
    console.error(error)
    try {
      message.error(axiosErrorFormat(error))
    } catch (error) {
      console.error(error)
    }
    // return Promise.reject(error)
  }
)

export const axiosErrorFormat = error => {
  let err = ''
  if (error instanceof AggregateError && error.errors.length >= 1) {
    return axiosErrorFormat(error.errors[0])
  }
  if (error.response) {
    const { data = {}, status } = error.response
    if (status < 600 && status >= 500) {
      err = 'Network error, please try again later'
    } else {
      err =
        (data?.error !== true && data?.error) ||
        data?.message ||
        'Request Error, please try again later'
    }
  } else if (error.request) {
    err = 'Network error, please try again later'
  } else {
    err = 'Error: ' + error.message
  }
  console.error(error)
  return err
}
