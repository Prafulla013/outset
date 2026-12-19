export const tint = (hex: string, amount: number) => {
  const mix = (start: number) => {
    const value = parseInt(hex.slice(start, start + 2), 16)
    return Math.round(value + (255 - value) * amount)
      .toString(16)
      .padStart(2, '0')
  }
  return `#${mix(1)}${mix(3)}${mix(5)}`
}
