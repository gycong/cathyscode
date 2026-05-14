import { useState } from 'react'
import { CopyOutlined, CheckOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import { copy } from '../utils/base'

export const CopyButton = props => {
  const { text, targetText } = props
  const [cpd, setCpd] = useState(false)

  return (
    <Button
      type="primary"
      icon={cpd ? <CheckOutlined /> : <CopyOutlined />}
      onClick={() => {
        const r = copy(targetText)
        if (r) setCpd(true)
        setTimeout(() => {
          setCpd(false)
        }, 3000)
      }}
    >
      {text}
    </Button>
  )
}
