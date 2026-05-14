import { getCode, postLogin } from '../../utils/gecProvider'

const getVerificationCode = async (req, res) => {
  const { phone, pass } = req.query
  if (!phone || !pass) {
    return res.status(400).end('参数错误')
  }
  const code = await getCode(phone, pass)
  if (code) {
    return res.status(200).json({
      code,
    })
  } else {
    return res.status(400).end('获取验证码失败')
  }
}

const login = async (req, res) => {
  const { phone, code, ck } = req.body
  if (!phone || !code || !ck) {
    return res.status(400).end('参数错误')
  }
  const resLogin = await postLogin(phone, code, ck)
  if (resLogin === 'success') {
    return res.status(200).json({ ck })
  } else {
    return res.status(400).end('登录失败')
  }
}

export default async function handler(req, res) {
  if (req.method === 'POST') {
    return await login(req, res)
  } else if (req.method === 'GET') {
    return await getVerificationCode(req, res)
  } else {
    res.status(405).end()
  }
}
