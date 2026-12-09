import type { GlossaryTerm } from "@/types/game";

const definitions = {
  股東: ["Shareholder", "持有公司股份的人，擁有公司的一部分。"],
  股利: ["Dividend", "公司決議分配給股東的現金或股票。"],
  籌資: ["Financing", "公司為了經營或擴張取得所需資金。"],
  供給: ["Supply", "在某個價格下，市場上願意賣出的數量。"],
  需求: ["Demand", "在某個價格下，市場上願意買進的數量。"],
  零股: ["Odd lot", "不足一張的股票，可用股數買賣。"],
  最高價: ["Day high", "這個交易日曾經成交的最高價格。"],
  "K 線": ["Candlestick", "用一根圖形呈現某段期間的開盤、收盤、最高與最低價。"],
  昨收價: ["Previous close", "上一個交易日最後的收盤價。"],
  開盤價: ["Opening price", "交易日開始時的第一個成交價格。"],
  移動平均線: ["Moving average", "將固定期間的價格取平均，隨新資料進來而更新。"],
  成交量: ["Trading volume", "某段期間實際完成買賣的數量。"],
  基本面: ["Fundamentals", "公司的營運、獲利、財務狀況等基本資訊。"],
  營收: ["Revenue", "公司銷售商品或提供服務認列的收入。"],
  毛利率: ["Gross margin", "營收扣掉營業成本後，剩餘毛利占營收的比例。"],
  營業成本: ["Cost of revenue", "公司為提供所售商品或服務直接發生的成本。"],
  EPS: ["Earnings per share", "每股普通股對應的公司盈餘。"],
  普通股: ["Common stock", "一般股東持有的股份，通常具有表決等權利。"],
  本益比: ["Price-to-earnings ratio", "股價相當於每股盈餘的幾倍。"],
  投資評等: ["Investment rating", "分析師對股票提出的研究判斷，例如買進、持有或賣出。"],
  目標價: ["Target price", "分析師依據估值假設推算出的股價。"],
  產品組合: ["Product mix", "公司各項產品在整體銷售中所占的比例。"],
  客戶集中: ["Customer concentration", "公司的營收高度仰賴少數客戶。"],
  估值: ["Valuation", "運用財務表現與市場假設來估計公司或股票的價值。"],
} as const;

export function glossaryTerms(...words: (keyof typeof definitions)[]): GlossaryTerm[] {
  return words.map((word) => {
    const [en, plain] = definitions[word];
    return { word, en, plain };
  });
}
