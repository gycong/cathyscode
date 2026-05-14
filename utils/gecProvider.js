import { axios } from './request'

export const getCode = async (phone, pass) => {
  // 1. 账号密码登录 -> 获取 cookie

  // 涉及网站数据代码已被注释，仅用于公开展示
  const urlLogin = ''
  const resLogin = await axios.post(urlLogin, {
    userName: phone,
    password: pass,
  })
  const ck = parseCk(resLogin.headers['set-cookie'])
  // 2. 获取验证码
  // 涉及网站数据代码已被注释，仅用于公开展示
  const urlCaptcha = `=${phone}`
  const { data } = await axios.get(urlCaptcha, {
    headers: {
      cookie: `GECOASYSTEM=${ck['GECOASYSTEM']}`,
    },
  })

  if (data?.error?.returnCode === 0) {
    return `GECOASYSTEM=${ck['GECOASYSTEM']}`
  }
}

const parseCk = ck => {
  if (Array.isArray(ck)) {
    ck = ck.join(';')
  }
  const arr = ck.split(';')
  const obj = {}
  arr.forEach(item => {
    const [key, value] = item.split('=')
    obj[key] = value
  })
  return obj
}

export const postLogin = async (phone, code, ck) => {
  // 涉及网站数据代码已被注释，仅用于公开展示
  const urlLogin = ''
  const resLogin = await axios.post(
    urlLogin,
    {
      phone,
      code,
    },
    {
      headers: {
        cookie: ck,
      },
    }
  )

  // 涉及网站数据代码已被注释，仅用于公开展示
  const urlCheckLogin = ''
  const { data } = await axios.get(urlCheckLogin, {
    headers: {
      cookie: ck,
    },
  })

  if (data?.error?.returnCode === 0) {
    return 'success'
  }
}
