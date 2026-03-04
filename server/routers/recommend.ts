import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";

// 硬件数据（内嵌在服务端，发布后即可使用）
const hardwareData: Record<string, Array<{
  brand: string;
  model: string;
  price: number;
  specs: string;
}>> = {
  cpu: [
    // 入门级
    { brand: "Intel", model: "Core i3-12100F", price: 549, specs: "4核8线程, 3.3GHz, 入门首选" },
    { brand: "AMD", model: "Ryzen 5 5600", price: 799, specs: "6核12线程, 3.5GHz, AM4性价比" },
    { brand: "Intel", model: "Core i5-12400F", price: 849, specs: "6核12线程, 2.5GHz" },
    // 中端
    { brand: "AMD", model: "Ryzen 5 7500F", price: 1239, specs: "6核12线程, 3.7GHz, AM5入门" },
    { brand: "Intel", model: "Core i5-13400F", price: 1349, specs: "10核16线程, 2.5GHz" },
    { brand: "Intel", model: "Core i5-13600KF", price: 1999, specs: "14核20线程, 3.5GHz" },
    // 高端
    { brand: "Intel", model: "Core i7-13700KF", price: 2999, specs: "16核24线程, 3.4GHz" },
    { brand: "AMD", model: "Ryzen 7 7800X3D", price: 3299, specs: "8核16线程, 4.2GHz, 游戏神U" },
    { brand: "Intel", model: "Core i7-14700KF", price: 3499, specs: "20核28线程, 3.4GHz, 14代旗舰i7" },
    // 旗舰级
    { brand: "AMD", model: "Ryzen 9 7900X", price: 3999, specs: "12核24线程, 4.7GHz, 多核怪兽" },
    { brand: "AMD", model: "Ryzen 9 7950X", price: 4999, specs: "16核32线程, 4.5GHz, AM5顶级" },
    { brand: "Intel", model: "Core i9-14900KS", price: 5499, specs: "24核32线程, 3.2GHz, 14代旗舰" },
    { brand: "AMD", model: "Ryzen 9 9950X", price: 5999, specs: "16核32线程, 4.3GHz, Zen5旗舰" },
    { brand: "Intel", model: "Core i9-14900KS 特别版", price: 6299, specs: "24核32线程, 6.2GHz睿频, 极限超频" },
  ],
  gpu: [
    // 入门级
    { brand: "盈通", model: "RX 6500 XT 4G", price: 999, specs: "4GB GDDR6, 入门亮机" },
    { brand: "铭瑄", model: "RTX 4060 终结者 8G", price: 2399, specs: "8GB GDDR6" },
    { brand: "瀚铠", model: "RX 6750 GRE 12G", price: 2379, specs: "12GB GDDR6, 性价比之王" },
    // 中端
    { brand: "七彩虹", model: "RTX 4060 Ti 战斧 8G", price: 3199, specs: "8GB GDDR6" },
    { brand: "蓝宝石", model: "RX 7800 XT 白金版", price: 3899, specs: "16GB GDDR6" },
    // 中高端
    { brand: "七彩虹", model: "RTX 4070 SUPER 战斧 12G", price: 4999, specs: "12GB GDDR6X" },
    { brand: "华硕", model: "RTX 4070 Ti SUPER TUF", price: 6899, specs: "16GB GDDR6X" },
    // 高端
    { brand: "微星", model: "RTX 4080 SUPER GAMING X TRIO", price: 8999, specs: "16GB GDDR6X, 准旗舰" },
    { brand: "华硕", model: "RTX 4080 SUPER TUF OC", price: 9499, specs: "16GB GDDR6X, 军规品质" },
    // 旗舰级
    { brand: "华硕", model: "RTX 4090 TUF OC", price: 16999, specs: "24GB GDDR6X, 卡皇" },
    { brand: "微星", model: "RTX 4090 SUPRIM X", price: 17999, specs: "24GB GDDR6X, 超龙旗舰" },
    { brand: "华硕", model: "ROG STRIX RTX 4090 OC", price: 19999, specs: "24GB GDDR6X, 败家之眼" },
    { brand: "七彩虹", model: "RTX 4090 火神 OC", price: 18999, specs: "24GB GDDR6X, 国产旗舰" },
  ],
  motherboard: [
    // 入门级
    { brand: "昂达", model: "B550M-VH", price: 399, specs: "AM4, 极致性价比" },
    { brand: "微星", model: "H610M BOMBER DDR4", price: 549, specs: "LGA1700, 入门首选" },
    { brand: "华硕", model: "PRIME B760M-K D4", price: 799, specs: "LGA1700, 性价比" },
    // 中端
    { brand: "微星", model: "MAG B760M MORTAR WIFI II", price: 1199, specs: "LGA1700, 迫击炮" },
    { brand: "技嘉", model: "B650M AORUS ELITE AX ICE", price: 1399, specs: "AM5, 冰雕" },
    { brand: "华硕", model: "TUF GAMING B650M-PLUS WIFI", price: 1499, specs: "AM5, 重炮手" },
    { brand: "微星", model: "PRO Z790-P WIFI", price: 1599, specs: "LGA1700, Z790入门" },
    // 高端
    { brand: "华硕", model: "ROG STRIX Z790-A GAMING WIFI", price: 2799, specs: "LGA1700, ROG吹雪" },
    { brand: "微星", model: "MEG Z790 ACE", price: 3999, specs: "LGA1700, 战神旗舰" },
    { brand: "华硕", model: "ROG STRIX X670E-E GAMING WIFI", price: 3499, specs: "AM5, ROG旗舰" },
    // 旗舰级
    { brand: "华硕", model: "ROG MAXIMUS Z790 HERO", price: 5499, specs: "LGA1700, M15H旗舰" },
    { brand: "华硕", model: "ROG CROSSHAIR X670E HERO", price: 5299, specs: "AM5, C8H旗舰" },
    { brand: "微星", model: "MEG Z790 GODLIKE", price: 7999, specs: "LGA1700, 超神旗舰" },
  ],
  ram: [
    // 入门级
    { brand: "酷兽", model: "夜枭 DDR4 3200 8GB", price: 99, specs: "DDR4 3200, 极致低价" },
    { brand: "金百达", model: "银爵 DDR4 3200 16GB(8Gx2)", price: 239, specs: "DDR4 3200, 长鑫颗粒" },
    { brand: "光威", model: "天策 DDR4 3200 32GB(16Gx2)", price: 399, specs: "DDR4 3200, 大容量" },
    // 中端
    { brand: "金百达", model: "银爵 DDR5 6000 32GB(16Gx2)", price: 699, specs: "DDR5 6000, 海力士A-die" },
    { brand: "宏碁掠夺者", model: "Pallas II DDR5 6000 32GB", price: 799, specs: "DDR5 6000, C30低时序" },
    { brand: "芝奇", model: "幻锋戟 DDR5 6400 32GB", price: 1099, specs: "DDR5 6400, RGB灯条" },
    // 高端
    { brand: "芝奇", model: "幻锋戟 DDR5 6800 64GB(32Gx2)", price: 2199, specs: "DDR5 6800, 64GB大容量" },
    { brand: "海盗船", model: "统治者 DDR5 7200 32GB", price: 2499, specs: "DDR5 7200, 顶级频率" },
    // 旗舰级
    { brand: "芝奇", model: "皇家戟 DDR5 8000 64GB(32Gx2)", price: 3999, specs: "DDR5 8000, 极限频率" },
    { brand: "海盗船", model: "统治者 DDR5 7600 128GB(32Gx4)", price: 5999, specs: "DDR5 7600, 128GB工作站" },
  ],
  storage: [
    // 入门级
    { brand: "金百达", model: "KP260 1TB", price: 379, specs: "PCIe 4.0, 极致性价比" },
    { brand: "铠侠", model: "RC20 1TB", price: 459, specs: "PCIe 3.0, 独立缓存" },
    { brand: "致态", model: "TiPlus7100 1TB", price: 549, specs: "PCIe 4.0, 国产之光" },
    // 中端
    { brand: "三星", model: "990 PRO 1TB", price: 799, specs: "PCIe 4.0, 顶级性能" },
    { brand: "宏碁掠夺者", model: "GM7 2TB", price: 899, specs: "PCIe 4.0, 联芸主控" },
    { brand: "致态", model: "TiPlus7100 2TB", price: 999, specs: "PCIe 4.0, 大容量" },
    // 高端
    { brand: "三星", model: "990 PRO 2TB", price: 1599, specs: "PCIe 4.0, 2TB旗舰" },
    { brand: "西数", model: "SN850X 2TB", price: 1499, specs: "PCIe 4.0, 游戏专用" },
    // 旗舰级
    { brand: "三星", model: "990 PRO 4TB", price: 2999, specs: "PCIe 4.0, 4TB海量" },
    { brand: "希捷", model: "FireCuda 540 2TB", price: 2499, specs: "PCIe 5.0, 下一代速度" },
    { brand: "海盗船", model: "MP700 PRO 4TB", price: 4999, specs: "PCIe 5.0, 4TB极速" },
  ],
  psu: [
    // 入门级
    { brand: "长城", model: "HOPE-6000DS", price: 289, specs: "500W, 稳定耐用" },
    { brand: "微星", model: "MAG A650BN", price: 349, specs: "650W, 铜牌认证" },
    { brand: "利民", model: "TG750", price: 429, specs: "750W, 金牌全模组" },
    // 中端
    { brand: "先马", model: "黑钻1000W", price: 749, specs: "1000W, 金牌全模组, ATX3.0" },
    { brand: "振华", model: "LEADEX III 850W", price: 849, specs: "850W, 金牌全模组" },
    { brand: "海韵", model: "FOCUS GX-850", price: 949, specs: "850W, 传家宝级电源" },
    // 高端
    { brand: "海韵", model: "PRIME TX-1000", price: 1699, specs: "1000W, 钛金认证, 旗舰" },
    { brand: "华硕", model: "ROG STRIX 1000W", price: 1499, specs: "1000W, ROG信仰" },
    // 旗舰级
    { brand: "海韵", model: "PRIME TX-1600", price: 2999, specs: "1600W, 钛金认证, 4090必备" },
    { brand: "华硕", model: "ROG THOR 1200P2", price: 2499, specs: "1200W, OLED屏显, 白金" },
    { brand: "振华", model: "LEADEX VII 1300W", price: 1999, specs: "1300W, 金牌全模组, ATX3.0" },
  ],
  cooler: [
    // 入门级
    { brand: "利民", model: "AX120 R SE", price: 79, specs: "单塔风冷, 百元级首选" },
    { brand: "九州风神", model: "玄冰400 V5", price: 99, specs: "单塔风冷, 经典升级" },
    { brand: "利民", model: "PA120 SE", price: 169, specs: "双塔风冷, 压制i5/R7" },
    // 中端
    { brand: "雅浚", model: "GA5 360", price: 329, specs: "360水冷, 入门水冷" },
    { brand: "瓦尔基里", model: "A360", price: 429, specs: "360水冷, 性价比之王" },
    // 高端
    { brand: "恩杰", model: "Kraken 360", price: 1099, specs: "360水冷, 带屏幕" },
    { brand: "华硕", model: "ROG RYUJIN III 360", price: 2199, specs: "360水冷, ROG龙神III, 3.5寸屏" },
    // 旗舰级
    { brand: "华硕", model: "ROG RYUJIN III 360 ARGB", price: 2799, specs: "360水冷, 龙神旗舰, 全ARGB" },
    { brand: "海盗船", model: "iCUE H170i ELITE LCD XT", price: 2499, specs: "420水冷, 2.1寸LCD屏" },
  ],
  // 高预算额外配件（机箱、显示器等）
  case: [
    { brand: "先马", model: "平头哥M1", price: 199, specs: "M-ATX, 入门机箱" },
    { brand: "爱国者", model: "YOGO M2 PRO", price: 299, specs: "M-ATX, 海景房" },
    { brand: "联力", model: "LANCOOL 216", price: 599, specs: "ATX, 高风道" },
    { brand: "联力", model: "O11 Dynamic EVO", price: 999, specs: "ATX, 经典海景房" },
    { brand: "华硕", model: "ROG Hyperion GR701", price: 3499, specs: "全塔, ROG太阳神" },
    { brand: "联力", model: "O11D EVO RGB", price: 1299, specs: "ATX, 全景RGB" },
  ],
  monitor: [
    { brand: "HKC", model: "G27H2 27寸", price: 799, specs: "2K 165Hz IPS" },
    { brand: "小米", model: "G27i 27寸", price: 999, specs: "2K 180Hz IPS" },
    { brand: "华硕", model: "VG27AQ1A 27寸", price: 1799, specs: "2K 170Hz IPS, TUF电竞" },
    { brand: "华硕", model: "ROG SWIFT PG27AQN", price: 5999, specs: "2K 360Hz, 电竞旗舰" },
    { brand: "三星", model: "玄龙骑士G9 49寸", price: 8999, specs: "5120x1440 240Hz, 超宽带鱼屏" },
    { brand: "华硕", model: "ROG SWIFT PG32UCDM", price: 9999, specs: "4K 240Hz OLED, 梦幻显示器" },
  ],
};

// 预算分配比例（根据使用场景调整）
// 核心部件（cpu/gpu/motherboard/ram/storage/psu/cooler）占主预算
// 外设（case/monitor）用剩余预算分配
const coreRatios: Record<string, Record<string, number>> = {
  gaming:      { cpu: 0.18, gpu: 0.45, motherboard: 0.08, ram: 0.07, storage: 0.07, psu: 0.06, cooler: 0.04 },
  workstation: { cpu: 0.25, gpu: 0.30, motherboard: 0.10, ram: 0.12, storage: 0.10, psu: 0.06, cooler: 0.04 },
  office:      { cpu: 0.25, gpu: 0.15, motherboard: 0.12, ram: 0.10, storage: 0.12, psu: 0.06, cooler: 0.03 },
  balanced:    { cpu: 0.22, gpu: 0.35, motherboard: 0.10, ram: 0.08, storage: 0.08, psu: 0.06, cooler: 0.04 },
};

// 外设分配比例（在剩余预算中分配）
const peripheralRatios: Record<string, Record<string, number>> = {
  gaming:      { case: 0.30, monitor: 0.70 },
  workstation: { case: 0.25, monitor: 0.75 },
  office:      { case: 0.25, monitor: 0.75 },
  balanced:    { case: 0.30, monitor: 0.70 },
};

function pickBest(items: Array<{brand:string;model:string;price:number;specs:string}>, componentBudget: number) {
  let bestItem = null;
  let bestPrice = -1;
  for (const item of items) {
    if (item.price <= componentBudget && item.price > bestPrice) {
      bestPrice = item.price;
      bestItem = item;
    }
  }
  // 保底：选最便宜的
  if (!bestItem) {
    bestItem = items.reduce((min, item) => item.price < min.price ? item : min, items[0]);
  }
  return bestItem;
}

function recommendConfig(budget: number, useCase: string) {
  const ratios = coreRatios[useCase] || coreRatios.balanced;
  const periphRatios = peripheralRatios[useCase] || peripheralRatios.balanced;
  const coreComponents = ['cpu', 'gpu', 'motherboard', 'ram', 'storage', 'psu', 'cooler'];
  const peripheralComponents = ['case', 'monitor'];
  const config: Record<string, any> = {};
  let totalPrice = 0;

  // 第一阶段：分配核心部件（占总预算的 85%）
  const coreBudget = budget * 0.85;
  for (const component of coreComponents) {
    const componentBudget = coreBudget * (ratios[component] || 0.1);
    const items = hardwareData[component] || [];
    if (items.length === 0) continue;

    const bestItem = pickBest(items, componentBudget);
    const shopUrl = `https://search.jd.com/Search?keyword=${encodeURIComponent(bestItem.brand + ' ' + bestItem.model)}&enc=utf-8`;
    config[component] = {
      brand: bestItem.brand,
      model: bestItem.model,
      price: bestItem.price,
      specs: bestItem.specs,
      shop_url: shopUrl,
    };
    totalPrice += bestItem.price;
  }

  // 第二阶段：剩余预算分配给外设（机箱+显示器）
  // 只有剩余预算足够时才分配外设，避免低预算超支
  const remainingForPeripherals = budget - totalPrice;
  if (remainingForPeripherals > 0) {
    for (const component of peripheralComponents) {
      const componentBudget = remainingForPeripherals * (periphRatios[component] || 0.5);
      const items = hardwareData[component] || [];
      if (items.length === 0) continue;

      // 外设不使用保底机制，预算不够就不推荐
      let bestItem = null;
      let bestPrice = -1;
      for (const item of items) {
        if (item.price <= componentBudget && item.price > bestPrice) {
          bestPrice = item.price;
          bestItem = item;
        }
      }

      if (bestItem) {
        const shopUrl = `https://search.jd.com/Search?keyword=${encodeURIComponent(bestItem.brand + ' ' + bestItem.model)}&enc=utf-8`;
        config[component] = {
          brand: bestItem.brand,
          model: bestItem.model,
          price: bestItem.price,
          specs: bestItem.specs,
          shop_url: shopUrl,
        };
        totalPrice += bestItem.price;
      }
    }
  }

  const budgetUtilization = Math.round((totalPrice / budget) * 1000) / 10;

  return {
    success: true,
    config,
    total_price: totalPrice,
    budget,
    budget_utilization: budgetUtilization,
    remaining_budget: budget - totalPrice,
    use_case: useCase,
  };
}

export const recommendRouter = router({
  generate: publicProcedure
    .input(
      z.object({
        budget: z.number().min(1000).max(200000),
        useCase: z.string().default("balanced"),
      })
    )
    .mutation(({ input }) => {
      return recommendConfig(input.budget, input.useCase);
    }),
});
