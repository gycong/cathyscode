import { axios } from '../../utils/request'
import { Cache, genCache } from '../../utils/cache'
import { team } from '../../utils/consts'

export default async function handler(req, res) {
  const { ck } = req.query
  if (!ck) return res.status(400).end()
  const { data } = await Cache(genCache(`order-${ck}`), async () => {
    const data = {
      // 涉及网站数据代码已被注释，仅用于公开展示
    }
    return {
      expire: Date.now() + (parseFloat(process.env.CUSTOMER_EXPIRE_HOUR) || 2) * 60 * 60 * 1000, // 缓存 2 小时
      data,
    }
  })
  res.status(200).json(format(data))
}

const format = data => {
  if (!data.data || !data.data.financeOrderList) return data
  data.data.financeOrderList = data.data.financeOrderList
    .map(d => {
      for (const k of ['createdAt', 'followAt', 'lastFollowAt']) {
        if (d[k]) d[k] = new Date(d[k])
      }
      return d
    })
    .filter(d => team.includes(d.directorUserRealName))
  return data
}
