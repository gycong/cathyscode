import { axios } from '../../utils/request'
import { Cache, genCache } from '../../utils/cache'
import { team, CUSTOMER_QUERY_LIMIT } from '../../utils/consts'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'
dayjs.extend(utc)
dayjs.extend(timezone)

const tz = 'Asia/Shanghai'
dayjs.tz.setDefault(tz)

export default async function handler(req, res) {
  try {
    const { ck, followAt = '', users = '' } = req.query
    if (!ck) return res.status(400).end()
    const body = { limit: CUSTOMER_QUERY_LIMIT }

    if (followAt) {
      body.followAt = `${followAt}&${followAt}`
      body.limit = 1
    } else {
      const now = new Date()
      const currMon = now.getMonth() + 1
      const currMonEnd = new Date(now.getFullYear(), currMon, 0)
      const currMonStart = new Date(new Date().setDate(1))
      body.createdAt = `${dayjs(currMonStart).format('YYYY-MM-DD')}&${dayjs(currMonEnd).format('YYYY-MM-DD')}`
    }
    if (users) {
      body.directorUserIdList = users.split(',').map(u => u.trim())
    }
    console.log({
      ck,
      followAt,
      users,
      body,
    })
    const { data } = await Cache(genCache(`customer-${ck}-${followAt}-${users}`), async () => {
      const data = {
        // 涉及网站数据代码已被注释，仅用于公开展示
      }
      return {
        expire: Date.now() + (parseFloat(process.env.CUSTOMER_EXPIRE_HOUR) || 2) * 60 * 60 * 1000, // 缓存 2 小时
        data,
      }
    })
    console.log('get cus: ')
    res.status(200).json(format(data))
  } catch (e) {
    console.log(e)
    return res.status(400).end()
  }
}

const format = data => {
  if (!data || !data.data || !data.data.customerConversionList) return data
  data.data.customerConversionList = data.data.customerConversionList.map(d => {
    for (const k of ['createdAt', 'followAt', 'lastFollowAt']) {
      // if (d[k]) d[k] = new Date(dayjs.tz(d[k], tz))
      if (d[k]) d[k] = dayjs(d[k]).tz(tz, true)
    }
    return d
  })
  // .filter(d => team.includes(d.directorUserRealName))
  return data
}
