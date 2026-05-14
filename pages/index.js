import Head from 'next/head'
import { useEffect, useState } from 'react'
import ReactECharts from 'echarts-for-react'
import { Table, Select, Space, Input, message } from 'antd'
import { httpReqest } from '../utils/request'
import { Button, Modal } from 'antd'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { checkRes } from '../utils/base'
const { Option } = Select
import { Daily } from '../components/daily'
import { Login } from '../components/login'

export default function Home() {
  const [ck, setCk] = useLocalStorage('ck', '')
  const [cus, setCus] = useState([])
  const [orders, setOrders] = useState([])
  const [cusV1, setCusV1] = useState({})
  const [selMonth, setSelMonth] = useState('')
  const [months, setMonths] = useState([])
  const [monthData, setMonthData] = useState([])
  const [totalCharts, setTotalCahrts] = useState({})

  const [selGrade, setSelGrade] = useState([])
  const [grades, setGrades] = useState([])

  const [selEduTemand, setSelEduTemand] = useState([])
  const [eduTemands, setEduTemands] = useState([])

  const [period, setPeriod] = useState('月度')
  const [modalVisible, setModalVisible] = useState(false)

  const allPeriod = ['月度', '季度', '年度']

  const [todayFollow, setTodayFollow] = useState(0)
  const [myTodayFollow, setMyTodayFollow] = useLocalStorage(0)

  let fetching = false

  const tags = [/百度*.背提/, /百度*.留学/, /百度*.竞赛/, /社群/, /新媒体/, /投放/, /高校/, /老客户推荐/]

  const reg2Str = reg => reg.toString().replace(/\*|\//g, '')

  const mo = date => new Date(date).toISOString().slice(0, 7)
  const year = date => new Date(date).toISOString().slice(0, 4)
  const quarter = date => `${year(date)}-${Math.ceil((new Date(date).getMonth() + 1) / 3)}`

  const getD = date => {
    let fn = ''
    if (period === '月度') {
      fn = mo
    } else if (period === '季度') {
      fn = quarter
    } else {
      fn = year
    }
    return fn(date)
  }

  const columns = [
    {
      title: '人员',
      dataIndex: 'name',
      key: 'name',
    },
    ...tags.map(t => {
      const n = reg2Str(t)
      return {
        title: n,
        dataIndex: n,
        key: n,
      }
    }),
    {
      title: '总计',
      dataIndex: 'total',
      key: 'total',
    },
    ...['海外升学', '国内升学', '其他'].map(e => {
      return { title: e, dataIndex: e, key: e }
    }),
    {
      title: '考博',
      dataIndex: '考博',
      render: text => <span className="gray">{text}</span>,
    },
  ]

  const getDir = dir => {
    if (/留学/.test(dir)) return '海外升学'
    if (/考研|保研|高考|考博/.test(dir)) return '国内升学'
    return '其他'
  }

  const cf = {
    title: {
      text: '团队整体资源数',
    },
    legend: {},
    dataZoom: [
      {
        id: 'dataZoomX',
        type: 'inside',
        xAxisIndex: [0],
        minSpan: 10,
        // filterMode: 'none'
      },
    ],
    toolbox: {
      show: true,
      orient: 'vertical',
      left: 'right',
      top: 'center',
      feature: {
        mark: { show: true },
        dataView: { show: true, readOnly: false },
        magicType: { show: true, type: ['line', 'bar', 'stack'] },
        restore: { show: true },
        saveAsImage: { show: true },
      },
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
        crossStyle: {
          color: '#999',
        },
      },
    },
    series: [],
    xAxis: {
      type: 'category',
      data: [],
      axisPointer: {
        type: 'shadow',
      },
    },
    yAxis: [
      {
        name: '数量',
        type: 'value',
        axisLabel: {
          formatter: '{value}',
        },
      },
    ],
  }

  const fetchCustomers = async () => {
    if (fetching || !ck) return
    fetching = true
    const data = await httpReqest.get(`/api/customer?ck=${ck}`, {
      showLoading: true,
    })

    if (!checkRes(data)) {
      message.error('登记已过期，请重新设置 cookie')
      setModalVisible(true)
    } else {
      setModalVisible(false)
    }
    if (data.data && data.data.customerConversionList) {
      setCus(data.data.customerConversionList.sort((a, b) => a.createdAt - b.createdAt))
      const today = new Date().toISOString().split('T')[0]
      const { data: follow } = await httpReqest.get(`/api/customer?ck=${ck}&followAt=${today}`, {
        showLoading: true,
      })
      if (follow?.allNum) {
        setTodayFollow(follow.allNum)
      }

      const { data: myFollow } = await httpReqest.get(
        `/api/customer?ck=${ck}&followAt=${today}&users=d935b360-5572-11eb-b572-6b8bd3e17986`,
        {
          showLoading: true,
        }
      )
      if (myFollow?.allNum) {
        setMyTodayFollow(myFollow.allNum)
      }
    }
    fetching = false
  }

  const fetchOrders = async () => {
    const { data } = await httpReqest.get(`/api/order?ck=${ck}`)
    if (data.data && data.data.financeOrderList) {
      setOrders(data.data.financeOrderList.sort((a, b) => a.createdAt - b.createdAt))
    }
  }

  const updateTotalCharts = () => {
    if (!cusV1 || !Object.keys(cusV1).length) return
    console.log('updateTotalCharts')
    let r = {}
    const date = Object.keys(cusV1).sort((a, b) => new Date(a) - new Date(b))
    setMonths(date)
    setSelMonth(date[date.length - 1])
    for (const k of date) {
      const vals = cusV1[k]
      for (const [name, vs] of Object.entries(vals)) {
        if (!r[name]) r[name] = []
        r[name].push([k, vs.length])
      }
    }
    cf.xAxis.data = date
    for (const [name, v] of Object.entries(r)) {
      cf.series.push({
        name,
        data: v,
        smooth: true,
        type: 'bar',
        markPoint: {
          data: [{ type: 'max', name: 'Max' }],
        },
        markLine: {
          data: [{ type: 'average', name: 'Avg' }],
        },
      })
    }
    setTotalCahrts(cf)
  }

  const updateCusV1 = () => {
    if (!cus || !cus.length) return
    const r = {}
    for (const c of cus) {
      let { directorUserRealName: u, createdAt, eduTemand, grade } = c
      if (!eduTemand) eduTemand = '信息不完整'
      if (!grade) grade = '信息不完整'
      if (selGrade.length && !selGrade.includes(grade)) continue
      if (selEduTemand.length && !selEduTemand.includes(eduTemand)) continue
      const d = getD(createdAt)
      if (!r[d]) r[d] = { [u]: [] }
      if (!r[d][u]) r[d][u] = []
      r[d][u].push(c)
    }
    setCusV1(r)
  }

  const updateChartOrder = () => {
    if (!orders || !orders.length) return
    const r = {}
    for (const c of orders) {
      const { directorUserRealName: u, createdAt } = c
      const d = pdd(createdAt)
      if (!r[u]) r[u] = { [d]: { n: 0, data: [] } }
      if (!r[u][d]) r[u][d] = { n: 0, data: [] }
      r[u][d].n += 1
      r[u][d].data.push(c)
    }
    setCahrtOrder(r)
  }

  const updateMonthData = () => {
    if (!cusV1 || !Object.keys(cusV1).length || !selMonth) return
    const d = cusV1[selMonth]
    if (!d) return
    let r = {}
    const res = []
    let total = { total: 0 }
    for (const [name, vals] of Object.entries(d)) {
      if (!r[name]) r[name] = { total: 0 }
      for (const c of vals) {
        const { marketClueSource, level2Scourse, eduTemand } = c

        // 单人累计
        r[name].total += 1
        total.total += 1

        // 升学方向
        const dir = getDir(eduTemand)
        if (!r[name][dir]) r[name][dir] = 0
        r[name][dir] += 1

        // 考博-单独计算
        const kb = /考博/
        const kbk = reg2Str(kb)
        if (kb.test(eduTemand)) {
          if (!r[name][kbk]) r[name][kbk] = 0
          r[name][kbk] += 1
          // 考博加总
          if (!total[kbk]) total[kbk] = 0
          total[kbk] += 1
        }
        // 加总
        if (!total[dir]) total[dir] = 0
        total[dir] += 1

        // 资源来源
        let s = '未知'
        const tg = tags.filter(t => t.test(marketClueSource))
        if (!tg.length) {
          s = '线下'
        } else {
          s = reg2Str(tg[0])
        }

        if (!r[name][s]) r[name][s] = 0
        r[name][s] += 1

        if (!total[s]) total[s] = 0
        total[s] += 1
      }
    }

    for (const [name, v] of Object.entries(r)) {
      res.push({
        name,
        ...v,
      })
    }
    res.push({
      name: '总计',
      ...total,
    })
    for (const row of res) {
      const total = row.total
      if (!total) continue
      for (const [k, v] of Object.entries(row)) {
        if (['name', 'total'].includes(k)) continue
        row[k] = `${v} (${parseFloat(((v / total) * 100).toFixed(1))}%)`
      }
    }
    setMonthData(res)
  }

  useEffect(() => {
    if (!ck) setModalVisible(true)
    fetchCustomers()
    // fetchOrders()
  }, [ck])

  useEffect(() => {
    const _eduTemands = []
    const _grades = []
    cus.map(c => {
      let { eduTemand, grade } = c
      if (!eduTemand) eduTemand = '信息不完整'
      if (!grade) grade = '信息不完整'
      if (!_eduTemands.includes(eduTemand)) _eduTemands.push(eduTemand)
      if (!_grades.includes(grade)) _grades.push(grade)
    })
    setEduTemands(_eduTemands)
    setGrades(_grades)
  }, [cus])

  useEffect(() => {
    updateCusV1()
  }, [cus, selGrade, selEduTemand, period])
  useEffect(() => {
    updateTotalCharts()
  }, [cusV1])
  useEffect(() => {
    updateMonthData()
  }, [cusV1, selMonth])

  return (
    <div
    // style={{ minHeight: '1200px', marginTop: '20px', marginBottom: '50px' }}
    >
      <Head>
        <title>Cathy Data</title>
        <meta name="description" content="gec data" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <h1>Cathy DATA</h1>
      <div style={{ padding: '20px' }}>
        <Button type="primary" onClick={() => setModalVisible(!modalVisible)}>
          登录
        </Button>
        <Login modalVisible={modalVisible} setModalVisible={setModalVisible} ck={ck} setCk={setCk}></Login>
      </div>

      <Daily cus={cus} todayFollow={todayFollow} myTodayFollow={myTodayFollow}></Daily>

      <div style={{ marginTop: '20px' }}>
        <h2>资源统计</h2>
        <Space>
          周期：
          <Select value={period} style={{ width: 100 }} onChange={v => setPeriod(v)}>
            {allPeriod.map(m => {
              return (
                <Option value={m} key={m}>
                  {m}
                </Option>
              )
            })}
          </Select>
          年级:
          <Select value={selGrade} mode="multiple" style={{ width: 100 }} allowClear onChange={v => setSelGrade(v)}>
            {grades.sort().map(m => {
              return (
                <Option value={m} key={m}>
                  {m}
                </Option>
              )
            })}
          </Select>
          升学需求：
          <Select
            value={selEduTemand}
            mode="multiple"
            style={{ width: 100 }}
            allowClear
            onChange={v => setSelEduTemand(v)}
          >
            {eduTemands.sort().map(m => {
              return (
                <Option value={m} key={m}>
                  {m}
                </Option>
              )
            })}
          </Select>
        </Space>
      </div>

      <div style={{ marginTop: '20px' }}>
        <ReactECharts option={totalCharts} />
      </div>

      {/* <Space>
        <Select
          value={selMonth}
          style={{ width: 120 }}
          onChange={v => setSelMonth(v)}
        >
          {months
            .slice()
            .sort((a, b) => -(new Date(a) - new Date(b)))
            .map(m => {
              return (
                <Option value={m} key={m}>
                  {m}
                </Option>
              )
            })}
        </Select>
        数据
      </Space> */}

      {/* <div style={{ marginTop: '20px' }}>
        <Table
          dataSource={monthData}
          bordered
          pagination={false}
          columns={columns}
        />
      </div> */}
    </div>
  )
}
