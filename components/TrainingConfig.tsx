import { Command, TrainingSettings, CommandConfig } from '../App';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { Play, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';

interface TrainingConfigProps {
  commands: Command[];
  trainingSettings: TrainingSettings;
  setTrainingSettings: React.Dispatch<React.SetStateAction<TrainingSettings>>;
  onStartTraining: () => void;
}

export function TrainingConfig({
  commands,
  trainingSettings,
  setTrainingSettings,
  onStartTraining,
}: TrainingConfigProps) {
  const updateCommandConfig = (commandId: string, value: number) => {
    const existingConfig = trainingSettings.commandConfigs.find(c => c.commandId === commandId);
    
    if (existingConfig) {
      setTrainingSettings({
        ...trainingSettings,
        commandConfigs: trainingSettings.commandConfigs.map(c =>
          c.commandId === commandId ? { ...c, count: value } : c
        ),
      });
    } else {
      const newConfig: CommandConfig = {
        commandId,
        count: value,
      };
      setTrainingSettings({
        ...trainingSettings,
        commandConfigs: [...trainingSettings.commandConfigs, newConfig],
      });
    }
  };

  const getCommandConfig = (commandId: string): CommandConfig => {
    return trainingSettings.commandConfigs.find(c => c.commandId === commandId) || {
      commandId,
      count: 1,
    };
  };

  // 只获取选中的指令
  const selectedCommands = commands.filter(cmd => cmd.selected);

  const canStartTraining = () => {
    if (selectedCommands.length === 0) return false;
    
    // 检查是否有指令的 sessionCount > 0
    const hasValidCommands = selectedCommands.some(cmd => cmd.sessionCount > 0);
    if (!hasValidCommands) return false;
    
    // 检查所有 sessionCount > 0 的指令是否都已录音
    const hasRecordedAudio = selectedCommands
      .filter(cmd => cmd.sessionCount > 0)
      .every(cmd => cmd.audioUrl);
    
    return hasRecordedAudio;
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}分${secs}秒`;
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg sm:text-xl">训练总设置</CardTitle>
          <CardDescription className="text-xs sm:text-sm">设置训练的总时长和指令间隔</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 sm:space-y-6">
          <div className="space-y-2">
            <Label className="text-sm sm:text-base">训练时长: {formatTime(trainingSettings.duration)}</Label>
            <Slider
              value={[trainingSettings.duration]}
              onValueChange={([value]) => setTrainingSettings({ ...trainingSettings, duration: value })}
              min={60}
              max={1800}
              step={30}
            />
            <p className="text-xs sm:text-sm text-gray-500">范围: 1分钟 - 30分钟</p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="space-y-2">
              <Label className="text-xs sm:text-sm">最小间隔(秒)</Label>
              <Input
                type="number"
                value={trainingSettings.minBreakTime}
                onChange={(e) => setTrainingSettings({
                  ...trainingSettings,
                  minBreakTime: parseInt(e.target.value) || 0
                })}
                min={1}
                className="h-9"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs sm:text-sm">最大间隔(秒)</Label>
              <Input
                type="number"
                value={trainingSettings.maxBreakTime}
                onChange={(e) => setTrainingSettings({
                  ...trainingSettings,
                  maxBreakTime: parseInt(e.target.value) || 0
                })}
                min={1}
                className="h-9"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg sm:text-xl">训练指令预览</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            将使用以下指令进行训练（在"指令管理"中可设置每个指令的播放次数）
          </CardDescription>
        </CardHeader>
        <CardContent>
          {selectedCommands.length === 0 ? (
            <p className="text-gray-500 text-center py-6 sm:py-8 text-sm sm:text-base">
              请先在"指令管理"中选中要训练的指令
            </p>
          ) : (
            <div className="space-y-2 sm:space-y-3">
              {[...selectedCommands].sort((a, b) => a.order - b.order).map((command) => {
                return (
                  <div key={command.id} className="p-3 sm:p-4 border rounded-lg bg-white">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-sm sm:text-base">{command.name}</p>
                        {!command.audioUrl && (
                          <p className="text-xs sm:text-sm text-orange-600">⚠️ 未录音</p>
                        )}
                      </div>
                      <span className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">
                        单次 <span className="text-blue-600">{command.sessionCount}x</span>
                      </span>
                    </div>
                  </div>
                );
              })}
              <p className="text-xs sm:text-sm text-gray-500 mt-3 sm:mt-4 text-center">
                💡 提示：在"指令管理"页面可以批量设置单次训练播放次数
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {!canStartTraining() && selectedCommands.length > 0 && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-xs sm:text-sm">
            请确保：1) 至少有一个指令的单次播放次数大于0；2) 所有使用的指令都已录音
          </AlertDescription>
        </Alert>
      )}

      <Button
        onClick={onStartTraining}
        disabled={!canStartTraining()}
        className="w-full h-11 sm:h-12"
        size="lg"
      >
        <Play className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
        开始训练
      </Button>
    </div>
  );
}
