export const checkRes = res => {
  if (res && res.error && res.error.returnCode === 1) {
    return false
  }
  return true
}

export const round = (value, decimals = 2) => {
  return Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals) || 0
}

export const copy = async text => {
  if (!navigator?.clipboard) {
    console.warn('Clipboard not supported')
    return false
  }
  try {
    await navigator.clipboard.writeText(text)
    return text
  } catch (error) {
    console.warn('Copy failed', error)
    return false
  }
}

export const pick = array => {
  return array[Math.floor(Math.random() * array.length)]
}
