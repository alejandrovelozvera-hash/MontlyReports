import { getMonthName } from './date'

// Use global Design type from vite-env.d.ts
type Design = globalThis.Design

export interface CopyOptions {
  clientId: string
  sourceMonth: number
  sourceYear: number
  targetMonth: number
  targetYear: number
  designs: Design[]
  includePrice?: boolean
  includePlatform?: boolean
  newDate?: string
}

export function getPreviousMonthsWithDesigns(designs: Design[], currentMonth: number, currentYear: number, limit = 3) {
  const months: { month: number; year: number; count: number; designs: Design[] }[] = []
  
  for (let i = 1; i <= limit; i++) {
    let m = currentMonth - i
    let y = currentYear
    while (m <= 0) {
      m += 12
      y -= 1
    }
    
    const monthDesigns = designs.filter(d => {
      const dd = new Date(d.design_date)
      return dd.getMonth() + 1 === m && dd.getFullYear() === y
    })
    
    if (monthDesigns.length > 0) {
      months.push({ month: m, year: y, count: monthDesigns.length, designs: monthDesigns })
    }
  }
  
  return months
}

export async function copyDesignsToMonth(options: CopyOptions) {
  const { clientId, sourceMonth, sourceYear, targetMonth, targetYear, designs, includePrice = true, includePlatform = true, newDate } = options
  
  const sourceDesigns = designs.filter(d => {
    const dd = new Date(d.design_date)
    return dd.getMonth() + 1 === sourceMonth && dd.getFullYear() === sourceYear
  })
  
  if (sourceDesigns.length === 0) return { success: false, message: 'No hay diseños en el mes origen' }
  
  const targetDate = newDate || `${targetYear}-${String(targetMonth).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`
  
  const results = []
  for (const design of sourceDesigns) {
    const res = await window.electronAPI.createDesign({
      clientId,
      title: design.title,
      category: design.category,
      filePath: design.file_path,
      fileName: design.file_name,
      designDate: targetDate,
      price: includePrice ? (design.price || 0) : 0,
      platform: includePlatform ? (design.platform || '') : '',
      platform_cost: includePlatform ? (design.platform_cost || 0) : 0,
    })
    results.push(res)
  }
  
  return { success: true, count: results.length, designs: results }
}