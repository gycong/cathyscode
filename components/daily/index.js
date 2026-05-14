import { useEffect, useState } from 'react'
import { Col, Divider, Row, Input, InputNumber, Button } from 'antd'
import { round, pick } from '../../utils/base'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { onLineTag } from '../../utils/consts'
import { CopyButton } from '../../hooks/useCopyButton'

export const Daily = props => {
  const { cus, todayFollow, myTodayFollow } = props

  const [target, setTarget] = useLocalStorage('target', 0)
  const [currCompleted, setCurrCompleted] = useLocalStorage('currCompleted', 0)
  const [currCompletedNum, setCurrCompletedNum] = useLocalStorage('currCompletedNum', 0)
  const [currCompletedOnlineNum, setCurrCompletedOnlineNum] = useLocalStorage('currCompletedOnlineNum', 0)
  const [todayCompleted, setTodayCompleted] = useLocalStorage('todayCompleted', 0)
  const [acts, setActs] = useLocalStorage(
    'acts',
    '紧盯高意向-重点客户处理-CRM 检查-统计预计-重点客户梳理-数据梳理统计-抓业绩-预计统计-高意向跟进-就业跟进-解决琐碎问题-过资源'
  )

  const [thinks, setThinks] = useLocalStorage(
    'thinks',
    '积极进取-奋发向上-掌控节奏-不松懈-多关注心态建设，维护-精益进取-灵活，规范-多克服，多思考-多些耐心-培养战斗力-细节做到位-脚踏实地，稳步推进-静待花开-紧盯细节-持续稳定-鼓励与正反馈-细节之处多留意-打开思路-及时反馈-坚定目标-保持专注-持之以恒-积极主动-灵活应对-稳中求进-凝聚团队力量'
  )

  const now = new Date()
  const [dayStart, setDayStart] = useState(new Date(new Date().setHours(0, 0, 0, 0)))
  const [dayEnd, setDayEnd] = useState(new Date(new Date().setHours(24, 0, 0, 0)))
  const currMon = now.getMonth() + 1
  const currMonEnd = new Date(now.getFullYear(), currMon, 0)
  const currMonStart = new Date(new Date().setDate(1))
  const currMonDays = currMonEnd.getDate()
  const [info, setInfo] = useState({})
  const [teamNum, setTeamNum] = useLocalStorage('teamNum', 3)

  const [myCusNum, setMyCusNum] = useLocalStorage('myCusNum', 0)
  const [myTargetVal, setMyTargetVal] = useLocalStorage('myTargetVal', 120000)
  const [myFinishedVal, setMyFinishedVal] = useLocalStorage('myFinishedVal', 0)
  const [myFinishedNum, setMyFinishedNum] = useLocalStorage('myFinishedNum', 0)

  const progressOfDay = round((now.getDate() / currMonDays) * 100)

  const tmp = `
【Cathy- ${currMon}.${now.getDate()} 团队管理日报】

当日进账：${todayCompleted}
累计进账：${currCompleted}
明日预计进账：0
本月任务：${target}
完成率：${target ? round((currCompleted / target) * 100) : 0}%
时间进度：${progressOfDay}%
本月资源数：${info?.monReceive}
转化率：${info?.monReceive && currCompletedNum ? round((currCompletedNum / info?.monReceive) * 100) : 0}%
线上资源转化率：${
    info?.monOnline && currCompletedOnlineNum ? round((currCompletedOnlineNum / info?.monOnline) * 100) : 0
  }%

管理动作
- ${pick(acts.split('-'))}
- 团队3项是否完成：是

管理思考
- ${pick(thinks.split('-'))}

🌟${currMon}月组内CRM资源汇总:   ${info?.monthGroup?.a ? '高意向 ' + info?.monthGroup?.a : ''} ${
    info?.monthGroup?.b ? '中意向 ' + info?.monthGroup?.b : ''
  } ${info?.monthGroup?.c ? '低意向 ' + info?.monthGroup?.c : ''}
🌟当日组内资源跟进记录：${todayFollow}
🌟当日组内资源人均跟进：${round(todayFollow / teamNum, 1)}
🌟当日组内资源新接条数：${info?.todayGroup?.a ? '高意向 ' + info?.todayGroup?.a : ''} ${
    info?.todayGroup?.b ? '中意向 ' + info?.todayGroup?.b : ''
  } ${info?.todayGroup?.c ? '低意向 ' + info?.todayGroup?.c : ''}
`

  const tmp2 = `
【Cathy- ${currMon}月${now.getDate()}日 日报】

1. 总资源量：${myCusNum}
2. 转化率：${round((myFinishedNum / myCusNum) * 100)}%
3. 业绩金额：${myFinishedVal}
4. 完成率：${round((myFinishedVal / myTargetVal) * 100)}%
5. 跟进客户数量：${myTodayFollow || 0}
6. 明日明日进账：0
7. 明日重点跟进客户：
8. 复购/转介绍推进：暂无
9. 新增就Yeah咨询：0
`

  const newLevel = l => {
    l.a = (l?.A || 0) + (l?.B || 0)
    l.b = l?.C || 0
    l.c = (l?.D || 0) + (l?.E || 0)
    return l
  }
  const formatCus = cus => {
    // 1. 计算今日接收的资源 -> 优先级分类
    // 2. 累积本月资源数 -> 线上资源

    console.log('formatCus', cus)

    let todayReceiveNum = 0
    let todayReceive = []
    let monReceive = 0
    let monOnline = 0
    let myCus = 0
    const todayGroup = {}
    const monthGroup = {}
    for (let i = 0; i < cus.length; i++) {
      const c = cus[i]
      const { createdAt, level2Scourse, followIntentionality } = c
      const ra = new Date(createdAt)
      // 今日接收资源
      if (ra <= dayEnd && ra >= dayStart) {
        todayReceiveNum += 1
        todayReceive.push(c)
        if (!todayGroup[followIntentionality]) todayGroup[followIntentionality] = 0
        todayGroup[followIntentionality] += 1
      }
      // 本月资源
      if (ra <= currMonEnd) {
        // if (ra <= currMonEnd && ra >= currMonStart) {
        if (/葛玉聪/.test(c.directorUserRealName)) {
          myCus += 1
        }
        monReceive += 1
        if (level2Scourse && onLineTag.includes(level2Scourse)) {
          monOnline += 1
        }
        if (!monthGroup[followIntentionality]) monthGroup[followIntentionality] = 0
        monthGroup[followIntentionality] += 1
      }
    }

    newLevel(todayGroup)
    newLevel(monthGroup)

    setMyCusNum(myCus)

    return {
      todayReceiveNum,
      todayReceive,
      monReceive,
      monOnline,
      todayGroup,
      monthGroup,
    }
  }

  const addToTotal = () => {
    if (!todayCompleted) return
    setCurrCompleted(v => v + todayCompleted)
  }

  useEffect(() => {
    if (!cus || !cus.length) return
    const res = formatCus(cus)
    setInfo(res)
  }, [cus])

  // 时间进度

  return (
    <div style={{ padding: 16, textAlign: 'center' }}>
      <h2>日报参考</h2>
      <Row gutter={[16, 16]}>
        <Col flex={2}>
          <div>
            <span>今日入账: </span>
            <InputNumber value={todayCompleted} onChange={setTodayCompleted}></InputNumber>
            <Button onClick={addToTotal}>累加↓</Button>
          </div>
          <div>
            <span>累积入账: </span>
            <InputNumber value={currCompleted} onChange={setCurrCompleted}></InputNumber>
          </div>
          <div>
            <span>本月任务: </span>
            <InputNumber value={target} onChange={setTarget}></InputNumber>
          </div>

          <div>
            <span>签约数量: </span>
            <InputNumber value={currCompletedNum} onChange={setCurrCompletedNum}></InputNumber>
          </div>

          <div>
            <span>线上签约数量: </span>
            <InputNumber value={currCompletedOnlineNum} onChange={setCurrCompletedOnlineNum}></InputNumber>
          </div>
          <Divider />
          <div>
            <span>本月任务-自己: </span>
            <InputNumber value={myTargetVal} onChange={setMyTargetVal}></InputNumber>
          </div>
          <div>
            <span>累积入账-自己: </span>
            <InputNumber value={myFinishedVal} onChange={setMyFinishedVal}></InputNumber>
          </div>
          <div>
            <span>签约数量-自己: </span>
            <InputNumber value={myFinishedNum} onChange={setMyFinishedNum}></InputNumber>
          </div>
          <div>
            时间进度：{now.getDate()} / {currMonDays} = {progressOfDay} %
          </div>
          <div>今日跟进数量：{todayFollow}</div>
          <div>
            本月资源数：{info?.monReceive} (
            {info?.monReceive && currCompletedNum ? round((currCompletedNum / info?.monReceive) * 100) : 0} %)
          </div>
          <div>本月分布：{JSON.stringify(info?.monthGroup)}</div>
          <div>
            本月线上资源数：{info?.monOnline} (
            {info?.monOnline && currCompletedOnlineNum ? round((currCompletedOnlineNum / info?.monOnline) * 100) : 0} %)
          </div>
          <div>今日资源数：{info?.todayReceiveNum}</div>
          <div>
            今日资源分布情况：
            {JSON.stringify(info?.todayGroup || {})}
          </div>

          <div>
            组内人员数量
            <InputNumber value={teamNum} onChange={setTeamNum}></InputNumber>
          </div>
        </Col>
        <Col flex={3}>
          <CopyButton text="复制管理日报" targetText={tmp}></CopyButton>
          <div style={{ whiteSpace: 'pre' }}>{tmp}</div>
          <Divider />
          <CopyButton text="复制我的日报" targetText={tmp2}></CopyButton>
          <div style={{ whiteSpace: 'pre' }}>{tmp2}</div>
        </Col>
      </Row>
    </div>
  )
}
