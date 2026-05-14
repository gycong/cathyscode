import { useEffect, useState } from 'react'
import ReactECharts from 'echarts-for-react'
import { Table, Select, Space, Input, message, Button, Modal } from 'antd'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { httpReqest } from '../../utils/request'

export const Login = props => {
  const { modalVisible = false, setModalVisible, ck, setCk } = props

  const [hideMore, setHideMore] = useState(true)
  const [phone, setPhone] = useLocalStorage('phone', '15210393117')
  const [pass, setPass] = useLocalStorage('pass', 'GEC8323')
  const [bkCk, setBkCk] = useState('')
  const [code, setCode] = useState('')

  const getCode = async () => {
    if (!phone) {
      message.error('请输入手机号')
      return
    }
    if (!pass) {
      message.error('请输入密码')
      return
    }
    const data = await httpReqest.get(`/api/login?phone=${phone}&pass=${pass}`)
    if (data?.code) {
      setBkCk(data.code)
      message.success('发送成功')
    } else {
      message.error('发送失败')
    }
  }

  const login = async () => {
    if (!phone) {
      message.error('请输入手机号')
      return
    }
    if (!code || code.length !== 6) {
      message.error('请输入正确的验证码')
      console.log({
        msg: 'no code',
        message,
      })
      return
    }
    if (!bkCk) {
      message.error('请重新获取验证码')
      return
    }
    const data = await httpReqest.post(`/api/login`, {
      phone,
      code,
      ck: bkCk,
    })
    if (data?.ck) {
      setCk(data.ck)
      message.success('登录成功')
    } else {
      message.error('登录失败')
    }
  }

  return (
    <Modal
      title="登录"
      visible={modalVisible}
      onOk={() => setModalVisible(false)}
      onCancel={() => setModalVisible(false)}
    >
      <div
        style={{
          display: 'flex',
          gap: '1rem',
          flexDirection: 'column',
          marginTop: '1rem',
        }}
      >
        <Input
          placeholder="手机号"
          value={phone}
          onChange={e => setPhone(e.target.value)}
        />

        <div style={{ display: 'flex', gap: '1rem' }}>
          <Input
            placeholder="输入验证码"
            value={code}
            onChange={e => setCode(e.target.value)}
          />
          <Button onClick={getCode}>{'获取验证码'}</Button>
          <Button onClick={login}>{'登录'}</Button>
        </div>

        <div
          style={{
            display: hideMore ? 'none' : 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}
        >
          <Input
            placeholder="密码"
            value={pass}
            onChange={e => setPass(e.target.value)}
          />

          <Input
            placeholder="cookie"
            value={ck}
            onChange={e => setCk(e.target.value)}
          />
        </div>
        <Button type="link" onClick={() => setHideMore(!hideMore)}>
          {hideMore ? 'Detail' : 'hide'}
        </Button>
      </div>
    </Modal>
  )
}
