import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Zap, Cpu, Monitor, Layers, MemoryStick, HardDrive, Wind, ExternalLink, Loader2, Box, Tv } from 'lucide-react';
import { trpc } from '@/lib/trpc';

interface HardwareItem {
  brand: string;
  model: string;
  price: number;
  specs: string;
  shop_url?: string;
}

interface Config {
  [key: string]: HardwareItem;
}

interface RecommendationResult {
  success: boolean;
  config: Config;
  total_price: number;
  budget: number;
  budget_utilization: number;
  remaining_budget: number;
  use_case: string;
}

export default function Home() {
  const [budget, setBudget] = useState(6000);
  const [useCase, setUseCase] = useState('balanced');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const recommendMutation = trpc.recommend.generate.useMutation({
    onSuccess: (data: any) => {
      if (data.success) {
        setResult(data as RecommendationResult);
        setErrorMsg(null);
      } else {
        setErrorMsg('推荐失败，请稍后再试');
      }
    },
    onError: (err: any) => {
      setErrorMsg(err.message || '未知错误');
    },
    onSettled: () => {
      setIsLoading(false);
    },
  });

  const useCases = [
    { value: 'gaming', label: '🎮 游戏玩家' },
    { value: 'workstation', label: '💼 工作站' },
    { value: 'office', label: '📄 办公用户' },
    { value: 'balanced', label: '⚖️ 均衡配置' },
  ];

  const getRecommendation = () => {
    if (budget < 1000) {
      setErrorMsg('预算最低1000元');
      return;
    }
    if (budget > 200000) {
      setErrorMsg('预算最高200000元');
      return;
    }
    setIsLoading(true);
    setErrorMsg(null);
    recommendMutation.mutate({ budget, useCase });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
    }).format(price);
  };

  const getComponentIcon = (component: string) => {
    const icons: Record<string, React.ReactNode> = {
      cpu: <Cpu className="w-5 h-5" />,
      gpu: <Monitor className="w-5 h-5" />,
      motherboard: <Layers className="w-5 h-5" />,
      ram: <MemoryStick className="w-5 h-5" />,
      storage: <HardDrive className="w-5 h-5" />,
      psu: <Zap className="w-5 h-5" />,
      cooler: <Wind className="w-5 h-5" />,
      case: <Box className="w-5 h-5" />,
      monitor: <Tv className="w-5 h-5" />,
    };
    return icons[component] || <Zap className="w-5 h-5" />;
  };

  const componentLabels: Record<string, string> = {
    cpu: 'CPU处理器',
    gpu: '显卡',
    motherboard: '主板',
    ram: '内存',
    storage: '固态硬盘',
    psu: '电源',
    cooler: '散热器',
    case: '机箱',
    monitor: '显示器',
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* 背景装饰 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-chart-2/5 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* 标题 */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 glow-text">
            电脑配置推荐系统
          </h1>
          <p className="text-muted-foreground text-lg">根据预算和需求，为您推荐最优的硬件配置</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 左侧配置面板 */}
          <div className="lg:col-span-1">
            <div className="tech-card sticky top-8">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Zap className="w-5 h-5 text-primary" />
                配置参数
              </h2>

              {/* 预算输入 */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2 text-muted-foreground">预算 (¥)</label>
                <input
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(parseFloat(e.target.value) || 0)}
                  className="tech-input w-full"
                  min="1000"
                  max="200000"
                  step="100"
                />
                <div className="text-xs text-muted-foreground mt-1">{formatPrice(budget)}</div>
              </div>

              {/* 使用场景选择 */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2 text-muted-foreground">使用场景</label>
                <select
                  value={useCase}
                  onChange={(e) => setUseCase(e.target.value)}
                  className="tech-input w-full"
                >
                  {useCases.map((uc) => (
                    <option key={uc.value} value={uc.value}>
                      {uc.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* 获取推荐按钮 */}
              <Button
                onClick={getRecommendation}
                disabled={isLoading}
                className="w-full tech-button text-base py-3"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    正在推荐...
                  </>
                ) : (
                  '获取推荐配置'
                )}
              </Button>

              {/* 错误提示 */}
              {errorMsg && (
                <div className="mt-4 p-3 bg-destructive/20 border border-destructive rounded text-destructive text-sm">
                  {errorMsg}
                </div>
              )}
            </div>
          </div>

          {/* 右侧推荐结果 */}
          <div className="lg:col-span-2">
            {result ? (
              <div className="space-y-4">
                {/* 预算统计 */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="tech-card">
                    <div className="text-muted-foreground text-sm mb-1">预算</div>
                    <div className="text-2xl font-bold text-primary">{formatPrice(result.budget)}</div>
                  </div>
                  <div className="tech-card">
                    <div className="text-muted-foreground text-sm mb-1">总价</div>
                    <div className="text-2xl font-bold text-chart-2">{formatPrice(result.total_price)}</div>
                  </div>
                  <div className="tech-card">
                    <div className="text-muted-foreground text-sm mb-1">利用率</div>
                    <div className="text-2xl font-bold text-green-400">{result.budget_utilization.toFixed(1)}%</div>
                  </div>
                </div>

                {/* 硬件配置卡片 */}
                <div className="space-y-3">
                  {Object.entries(result.config).map(([component, item]) => (
                    <div key={component} className="tech-card hover:border-primary transition-colors">
                      <div className="flex items-start gap-4">
                        <div className="text-primary mt-1">{getComponentIcon(component)}</div>
                        <div className="flex-1">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <div className="text-sm text-muted-foreground">{componentLabels[component] || component}</div>
                              {item.shop_url ? (
                                <a 
                                  href={item.shop_url} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="font-bold text-foreground hover:text-primary transition-colors flex items-center gap-1 group"
                                  title="点击去京东查看"
                                >
                                  {item.brand} {item.model}
                                  <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </a>
                              ) : (
                                <div className="font-bold text-foreground">{item.brand} {item.model}</div>
                              )}
                            </div>
                            <div className="text-right">
                              <div className="text-lg font-bold text-green-400">{formatPrice(item.price)}</div>
                            </div>
                          </div>
                          <div className="text-xs text-muted-foreground">{item.specs}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* 预算提示 */}
                {result.remaining_budget < 0 && (
                  <div className="p-4 bg-yellow-500/20 border border-yellow-500 rounded-lg text-yellow-200 text-sm">
                    推荐配置超预算 {formatPrice(Math.abs(result.remaining_budget))}，可考虑调整预算或选择其他配置
                  </div>
                )}
                {result.remaining_budget > 0 && result.budget_utilization >= 60 && (
                  <div className="p-4 bg-green-500/20 border border-green-500 rounded-lg text-green-200 text-sm">
                    还有 {formatPrice(result.remaining_budget)} 的预算空间
                  </div>
                )}
                {result.budget_utilization < 60 && (
                  <div className="p-4 bg-blue-500/20 border border-blue-500 rounded-lg text-blue-200 text-sm">
                    已为您推荐当前硬件库中的顶级配置，总价 {formatPrice(result.total_price)}。
                    剩余 {formatPrice(result.remaining_budget)} 可用于购买外设、升级显示器或添加更多存储。
                  </div>
                )}
              </div>
            ) : (
              <div className="tech-card p-12 text-center">
                <div className="text-muted-foreground text-lg">
                  设置预算和使用场景，点击"获取推荐配置"按钮开始
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
