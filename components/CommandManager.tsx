import { useState, useEffect } from 'react';
import { Command, Group, TrainingPreset } from '../App';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Mic, Square, Play, Trash2, Plus, GripVertical, Edit2, Check, X, FolderPlus, Folder, CheckSquare, Square as SquareIcon, Save, BookmarkPlus, Bookmark } from 'lucide-react';
import { Textarea } from './ui/textarea';
import { Alert, AlertDescription } from './ui/alert';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Checkbox } from './ui/checkbox';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Label } from './ui/label';

interface CommandManagerProps {
  commands: Command[];
  setCommands: React.Dispatch<React.SetStateAction<Command[]>>;
  groups: Group[];
  setGroups: React.Dispatch<React.SetStateAction<Group[]>>;
  trainingPresets: TrainingPreset[];
  setTrainingPresets: React.Dispatch<React.SetStateAction<TrainingPreset[]>>;
}

interface SortableCommandItemProps {
  command: Command;
  isRecording: boolean;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onPlayAudio: () => void;
  onDelete: () => void;
  onUpdateSessionCount: (count: number) => void;
  onToggleSelect: () => void;
  onEditGroup: () => void;
  groupColor?: string;
  groups: Group[];
}

const GROUP_COLORS = [
  { value: 'blue', label: '蓝色', class: 'bg-blue-500' },
  { value: 'green', label: '绿色', class: 'bg-green-500' },
  { value: 'purple', label: '紫色', class: 'bg-purple-500' },
  { value: 'pink', label: '粉色', class: 'bg-pink-500' },
  { value: 'yellow', label: '黄色', class: 'bg-yellow-500' },
  { value: 'red', label: '红色', class: 'bg-red-500' },
  { value: 'indigo', label: '靛蓝', class: 'bg-indigo-500' },
  { value: 'orange', label: '橙色', class: 'bg-orange-500' },
];

interface SortableGroupHeaderProps {
  group: Group | null;
  groupCommands: Command[];
  groupSelectedCount: number;
  onSelectAll: () => void;
  onBatchSetSessionCount: (count: number) => void;
}

function SortableGroupHeader({
  group,
  groupCommands,
  groupSelectedCount,
  onSelectAll,
  onBatchSetSessionCount,
}: SortableGroupHeaderProps) {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 640);
  const [showQuickSet, setShowQuickSet] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: group?.id || 'ungrouped' });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const getGroupColorClass = (color: string) => {
    const colorObj = GROUP_COLORS.find(c => c.value === color);
    return colorObj?.class || 'bg-gray-500';
  };

  // 移动端布局
  if (isMobile) {
    return (
      <div 
        ref={setNodeRef} 
        style={style}
        className="bg-gray-50 rounded-lg mb-2 overflow-hidden"
      >
        <div className="flex items-center gap-2 p-2">
          <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing">
            <GripVertical className="w-4 h-4 text-gray-400" />
          </div>
          {group && (
            <div className={`w-2 h-2 rounded-full ${getGroupColorClass(group.color)}`} />
          )}
          <button
            onClick={onSelectAll}
            className="flex items-center gap-1 flex-1 hover:text-blue-600"
          >
            <Folder className="w-4 h-4" />
            <span className="truncate">{group ? group.name : '未分组'}</span>
            <Badge variant="secondary" className="text-xs px-1">{groupCommands.length}</Badge>
            {groupSelectedCount > 0 && (
              <Badge variant="default" className="text-xs px-1">{groupSelectedCount}</Badge>
            )}
          </button>
          <Button
            onClick={() => setShowQuickSet(!showQuickSet)}
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
          >
            <span className="text-xs">⚡</span>
          </Button>
        </div>
        
        {showQuickSet && (
          <div className="flex items-center gap-1 px-2 pb-2">
            <span className="text-xs text-gray-600">快设:</span>
            {[1, 3, 5, 10].map(num => (
              <Button
                key={num}
                onClick={() => {
                  onBatchSetSessionCount(num);
                  setShowQuickSet(false);
                }}
                variant="outline"
                size="sm"
                className="h-7 px-2 text-xs flex-1"
              >
                {num}x
              </Button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 桌面端布局（原有布局）
  return (
    <div 
      ref={setNodeRef} 
      style={style}
      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg mb-3"
    >
      <div className="flex items-center gap-3">
        <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing">
          <GripVertical className="w-5 h-5 text-gray-400" />
        </div>
        {group ? (
          <>
            <div className={`w-3 h-3 rounded-full ${getGroupColorClass(group.color)}`} />
            <button
              onClick={onSelectAll}
              className="flex items-center gap-2 hover:text-blue-600"
            >
              <Folder className="w-4 h-4" />
              <span>{group.name}</span>
              <Badge variant="secondary">{groupCommands.length}</Badge>
              {groupSelectedCount > 0 && (
                <Badge variant="default">{groupSelectedCount} 已选</Badge>
              )}
            </button>
          </>
        ) : (
          <button
            onClick={onSelectAll}
            className="flex items-center gap-2 text-gray-600 hover:text-blue-600"
          >
            <Folder className="w-4 h-4" />
            <span>未分组</span>
            <Badge variant="secondary">{groupCommands.length}</Badge>
            {groupSelectedCount > 0 && (
              <Badge variant="default">{groupSelectedCount} 已选</Badge>
            )}
          </button>
        )}
      </div>
      
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-600">快速设置单次:</span>
        {[1, 3, 5, 10].map(num => (
          <Button
            key={num}
            onClick={() => onBatchSetSessionCount(num)}
            variant="outline"
            size="sm"
            className="h-7 px-2 text-xs"
          >
            {num}次
          </Button>
        ))}
      </div>
    </div>
  );
}

function SortableCommandItem({
  command,
  isRecording,
  onStartRecording,
  onStopRecording,
  onPlayAudio,
  onDelete,
  onUpdateSessionCount,
  onToggleSelect,
  onEditGroup,
  groupColor,
  groups,
}: SortableCommandItemProps) {
  const [isEditingCount, setIsEditingCount] = useState(false);
  const [editCount, setEditCount] = useState(command.sessionCount.toString());
  const [isMobile, setIsMobile] = useState(window.innerWidth < 640);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: command.id });

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleSaveCount = () => {
    const count = parseInt(editCount) || 0;
    onUpdateSessionCount(Math.max(0, count));
    setIsEditingCount(false);
  };

  const handleCancelEdit = () => {
    setEditCount(command.sessionCount.toString());
    setIsEditingCount(false);
  };

  const getGroupColorClass = (color?: string) => {
    const colorObj = GROUP_COLORS.find(c => c.value === color);
    return colorObj?.class || 'bg-gray-500';
  };

  // 移动端布局
  if (isMobile) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className={`p-3 border rounded-lg transition-colors ${
          command.selected ? 'bg-blue-50 border-blue-300' : 'bg-white'
        }`}
      >
        {/* 第一行：拖拽、选择框、名称 */}
        <div className="flex items-center gap-2 mb-2">
          <button
            className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600"
            {...attributes}
            {...listeners}
          >
            <GripVertical className="w-4 h-4" />
          </button>
          <Checkbox
            checked={command.selected}
            onCheckedChange={onToggleSelect}
          />
          {groupColor && (
            <div className={`w-2 h-2 rounded-full ${getGroupColorClass(groupColor)}`} />
          )}
          <span className="flex-1 truncate">{command.name}</span>
          <Button
            onClick={onDelete}
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
          >
            <Trash2 className="w-4 h-4 text-red-500" />
          </Button>
        </div>

        {/* 第二行：状态和设置 */}
        <div className="flex items-center justify-between mb-2 text-sm">
          <div className="flex items-center gap-2">
            {command.audioUrl ? (
              <span className="text-green-600">✓ 已录音</span>
            ) : (
              <span className="text-orange-600">未录音</span>
            )}
          </div>
          {isEditingCount ? (
            <div className="flex items-center gap-1">
              <Input
                type="number"
                value={editCount}
                onChange={(e) => setEditCount(e.target.value)}
                className="w-14 h-7 text-sm px-1"
                min="0"
                autoFocus
              />
              <Button
                onClick={handleSaveCount}
                size="sm"
                variant="ghost"
                className="h-7 w-7 p-0"
              >
                <Check className="w-4 h-4 text-green-600" />
              </Button>
              <Button
                onClick={handleCancelEdit}
                size="sm"
                variant="ghost"
                className="h-7 w-7 p-0"
              >
                <X className="w-4 h-4 text-red-600" />
              </Button>
            </div>
          ) : (
            <button
              onClick={() => setIsEditingCount(true)}
              className="text-blue-600 hover:text-blue-800"
            >
              单次 {command.sessionCount}x
            </button>
          )}
        </div>

        {/* 第三行：操作按钮 */}
        <div className="flex items-center gap-2">
          {isRecording ? (
            <Button
              onClick={onStopRecording}
              variant="destructive"
              size="sm"
              className="flex-1 h-9"
            >
              <Square className="w-4 h-4 mr-1" />
              停止
            </Button>
          ) : (
            <Button
              onClick={onStartRecording}
              variant="outline"
              size="sm"
              className="flex-1 h-9"
            >
              <Mic className="w-4 h-4 mr-1" />
              {command.audioUrl ? '重录' : '录音'}
            </Button>
          )}

          {command.audioUrl && (
            <Button
              onClick={onPlayAudio}
              variant="outline"
              size="sm"
              className="h-9 w-9 p-0"
            >
              <Play className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    );
  }

  // 桌面端布局（原有布局）
  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-3 p-4 border rounded-lg transition-colors ${
        command.selected ? 'bg-blue-50 border-blue-300' : 'bg-white'
      }`}
    >
      <Checkbox
        checked={command.selected}
        onCheckedChange={onToggleSelect}
      />

      {groupColor && (
        <div className={`w-1 h-12 rounded ${getGroupColorClass(groupColor)}`} />
      )}

      <button
        className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="w-5 h-5" />
      </button>

      <div className="flex-1">
        <div className="flex items-center gap-2">
          <p>{command.name}</p>
          <Button
            onClick={onEditGroup}
            variant="ghost"
            size="sm"
            className="h-6 px-2"
          >
            <Edit2 className="w-3 h-3 mr-1" />
            <span className="text-xs">改分组</span>
          </Button>
        </div>
        <div className="flex items-center gap-2 mt-1 flex-wrap">
          {command.audioUrl ? (
            <p className="text-sm text-green-600">✓ 已录音</p>
          ) : (
            <p className="text-sm text-orange-600">⚠️ 未录音</p>
          )}
          <span className="text-gray-300">|</span>
          {isEditingCount ? (
            <div className="flex items-center gap-1">
              <span className="text-sm text-gray-600">单次:</span>
              <Input
                type="number"
                value={editCount}
                onChange={(e) => setEditCount(e.target.value)}
                className="w-16 h-6 text-sm"
                min="0"
                autoFocus
              />
              <Button
                onClick={handleSaveCount}
                size="sm"
                variant="ghost"
                className="h-6 w-6 p-0"
              >
                <Check className="w-3 h-3 text-green-600" />
              </Button>
              <Button
                onClick={handleCancelEdit}
                size="sm"
                variant="ghost"
                className="h-6 w-6 p-0"
              >
                <X className="w-3 h-3 text-red-600" />
              </Button>
            </div>
          ) : (
            <button
              onClick={() => setIsEditingCount(true)}
              className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              单次 {command.sessionCount} 次
              <Edit2 className="w-3 h-3" />
            </button>
          )}
          <span className="text-gray-300">|</span>
          <p className="text-sm text-gray-500">已训练 {command.trainingCount} 次</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {isRecording ? (
          <Button
            onClick={onStopRecording}
            variant="destructive"
            size="sm"
          >
            <Square className="w-4 h-4 mr-2" />
            停止
          </Button>
        ) : (
          <Button
            onClick={onStartRecording}
            variant="outline"
            size="sm"
          >
            <Mic className="w-4 h-4 mr-2" />
            {command.audioUrl ? '重录' : '录音'}
          </Button>
        )}

        {command.audioUrl && (
          <Button
            onClick={onPlayAudio}
            variant="outline"
            size="sm"
          >
            <Play className="w-4 h-4" />
          </Button>
        )}

        <Button
          onClick={onDelete}
          variant="ghost"
          size="sm"
        >
          <Trash2 className="w-4 h-4 text-red-500" />
        </Button>
      </div>
    </div>
  );
}

export function CommandManager({ commands, setCommands, groups, setGroups, trainingPresets, setTrainingPresets }: CommandManagerProps) {
  const [newCommandName, setNewCommandName] = useState('');
  const [newCommandGroup, setNewCommandGroup] = useState<string>('');
  const [isCommandDialogOpen, setIsCommandDialogOpen] = useState(false);
  const [recordingCommandId, setRecordingCommandId] = useState<string | null>(null);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [recordingError, setRecordingError] = useState<string | null>(null);
  const [micPermission, setMicPermission] = useState<'granted' | 'denied' | 'prompt' | 'checking'>('checking');
  
  // 分组相关状态
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupColor, setNewGroupColor] = useState('blue');
  const [isGroupDialogOpen, setIsGroupDialogOpen] = useState(false);
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [editGroupName, setEditGroupName] = useState('');

  // 批量操作相关状态
  const [batchCount, setBatchCount] = useState('1');
  const [showBatchTools, setShowBatchTools] = useState(false);
  
  // 编辑指令分组状态
  const [editingCommandId, setEditingCommandId] = useState<string | null>(null);
  const [editCommandGroup, setEditCommandGroup] = useState<string>('');

  // 训练方案相关状态
  const [isPresetDialogOpen, setIsPresetDialogOpen] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [presetDescription, setPresetDescription] = useState('');
  const [showPresetList, setShowPresetList] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // 检查麦克风权限状态
  useEffect(() => {
    const checkPermission = async () => {
      try {
        if (navigator.permissions && navigator.permissions.query) {
          const result = await navigator.permissions.query({ name: 'microphone' as PermissionName });
          setMicPermission(result.state as 'granted' | 'denied' | 'prompt');
          
          result.onchange = () => {
            setMicPermission(result.state as 'granted' | 'denied' | 'prompt');
          };
        } else {
          setMicPermission('prompt');
        }
      } catch (error) {
        setMicPermission('prompt');
      }
    };
    
    checkPermission();
  }, []);

  const addCommand = () => {
    if (newCommandName.trim()) {
      const newCommand: Command = {
        id: Date.now().toString(),
        name: newCommandName.trim(),
        trainingCount: 0, // 历史统计
        sessionCount: 1, // 单次训练默认1次
        order: commands.length,
        groupId: newCommandGroup && newCommandGroup !== 'none' ? newCommandGroup : undefined,
        selected: false,
      };
      setCommands([...commands, newCommand]);
      setNewCommandName('');
      setNewCommandGroup('');
      setIsCommandDialogOpen(false);
    }
  };

  const deleteCommand = (id: string) => {
    setCommands(commands.filter(cmd => cmd.id !== id));
  };

  const updateSessionCount = (id: string, count: number) => {
    setCommands(commands.map(cmd =>
      cmd.id === id ? { ...cmd, sessionCount: count } : cmd
    ));
  };

  const toggleCommandSelect = (id: string) => {
    setCommands(commands.map(cmd =>
      cmd.id === id ? { ...cmd, selected: !cmd.selected } : cmd
    ));
  };

  const selectAllInGroup = (groupId: string | undefined) => {
    const groupCommands = commands.filter(cmd => cmd.groupId === groupId);
    const allSelected = groupCommands.every(cmd => cmd.selected);
    
    setCommands(commands.map(cmd =>
      cmd.groupId === groupId ? { ...cmd, selected: !allSelected } : cmd
    ));
  };

  const selectAll = () => {
    const allSelected = commands.every(cmd => cmd.selected);
    setCommands(commands.map(cmd => ({ ...cmd, selected: !allSelected })));
  };

  const batchSetSessionCount = () => {
    const count = parseInt(batchCount) || 0;
    setCommands(commands.map(cmd =>
      cmd.selected ? { ...cmd, sessionCount: Math.max(0, count) } : cmd
    ));
    setBatchCount('1');
    setShowBatchTools(false);
  };

  const batchSetSessionCountForGroup = (groupId: string | undefined, count: number) => {
    setCommands(commands.map(cmd =>
      cmd.groupId === groupId ? { ...cmd, sessionCount: Math.max(0, count) } : cmd
    ));
  };

  const updateCommandGroup = (commandId: string, newGroupId: string) => {
    setCommands(commands.map(cmd =>
      cmd.id === commandId 
        ? { ...cmd, groupId: newGroupId === 'none' ? undefined : newGroupId } 
        : cmd
    ));
    setEditingCommandId(null);
    setEditCommandGroup('');
  };

  // 保存当前训练方案
  const savePreset = () => {
    if (!presetName.trim()) return;

    const sessionCounts: { [key: string]: number } = {};
    commands.forEach(cmd => {
      sessionCounts[cmd.id] = cmd.sessionCount;
    });

    const newPreset: TrainingPreset = {
      id: Date.now().toString(),
      name: presetName.trim(),
      description: presetDescription.trim(),
      sessionCounts,
      createdAt: Date.now(),
    };

    setTrainingPresets([...trainingPresets, newPreset]);
    setPresetName('');
    setPresetDescription('');
    setIsPresetDialogOpen(false);
  };

  // 应用训练方案
  const applyPreset = (preset: TrainingPreset) => {
    setCommands(commands.map(cmd => ({
      ...cmd,
      sessionCount: preset.sessionCounts[cmd.id] ?? cmd.sessionCount,
    })));
    setShowPresetList(false);
  };

  // 删除训练方案
  const deletePreset = (presetId: string) => {
    setTrainingPresets(trainingPresets.filter(p => p.id !== presetId));
  };

  const addGroup = () => {
    if (newGroupName.trim()) {
      const newGroup: Group = {
        id: Date.now().toString(),
        name: newGroupName.trim(),
        color: newGroupColor,
        order: groups.length,
      };
      setGroups([...groups, newGroup]);
      setNewGroupName('');
      setNewGroupColor('blue');
      setIsGroupDialogOpen(false);
    }
  };

  const deleteGroup = (groupId: string) => {
    // 删除分组时，将该分组的指令移到未分组
    setCommands(commands.map(cmd =>
      cmd.groupId === groupId ? { ...cmd, groupId: undefined } : cmd
    ));
    setGroups(groups.filter(g => g.id !== groupId));
  };

  const updateGroupName = (groupId: string, name: string) => {
    setGroups(groups.map(g =>
      g.id === groupId ? { ...g, name } : g
    ));
    setEditingGroupId(null);
  };

  const startRecording = async (commandId: string) => {
    try {
      setRecordingError(null);
      
      // 检查浏览器是否支持
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setRecordingError('您的浏览器不支持录音功能。请使用 Chrome、Firefox 或 Safari 等现代浏览器。');
        return;
      }

      // 请求麦克风权限
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // 权限授予成功，更新状态
      setMicPermission('granted');
      
      // 尝试使用浏览器支持的音频格式
      let options = { mimeType: 'audio/webm' };
      if (!MediaRecorder.isTypeSupported('audio/webm')) {
        options = { mimeType: 'audio/mp4' };
        if (!MediaRecorder.isTypeSupported('audio/mp4')) {
          options = { mimeType: '' }; // 使用默认格式
        }
      }
      
      const recorder = new MediaRecorder(stream, options.mimeType ? options : undefined);
      const audioChunks: Blob[] = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunks.push(event.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: recorder.mimeType || 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);

        setCommands(prevCommands => prevCommands.map(cmd =>
          cmd.id === commandId
            ? { ...cmd, audioBlob, audioUrl }
            : cmd
        ));

        stream.getTracks().forEach(track => track.stop());
        setRecordingCommandId(null);
        setMediaRecorder(null);
      };

      recorder.onerror = (event) => {
        console.error('录音错误:', event);
        setRecordingError('录音过程中出现错误，请重试。');
        stream.getTracks().forEach(track => track.stop());
        setRecordingCommandId(null);
        setMediaRecorder(null);
      };

      recorder.start();
      setMediaRecorder(recorder);
      setRecordingCommandId(commandId);
    } catch (error: any) {
      console.error('录音启动失败:', error);
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        setMicPermission('denied');
        setRecordingError('permission-denied');
      } else if (error.name === 'NotFoundError') {
        setRecordingError('未找到麦克风设备。请确保您的设备连接了麦克风。');
      } else {
        setRecordingError('无法访问麦克风：' + (error.message || '未知错误'));
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      setMediaRecorder(null);
    }
  };

  const playAudio = (audioUrl: string) => {
    const audio = new Audio(audioUrl);
    audio.play();
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = commands.findIndex(cmd => cmd.id === active.id);
      const newIndex = commands.findIndex(cmd => cmd.id === over.id);

      const newCommands = arrayMove(commands, oldIndex, newIndex);
      // 更新order字段
      const updatedCommands = newCommands.map((cmd, index) => ({
        ...cmd,
        order: index,
      }));
      setCommands(updatedCommands);
    }
  };

  const handleGroupDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = groups.findIndex(g => g.id === active.id);
      const newIndex = groups.findIndex(g => g.id === over.id);

      const newGroups = arrayMove(groups, oldIndex, newIndex);
      // 更新order字段
      const updatedGroups = newGroups.map((grp, index) => ({
        ...grp,
        order: index,
      }));
      setGroups(updatedGroups);
    }
  };

  // 按order排序
  const sortedCommands = [...commands].sort((a, b) => a.order - b.order);
  const sortedGroups = [...groups].sort((a, b) => a.order - b.order);

  // 按分组组织指令
  const commandsByGroup = new Map<string | undefined, Command[]>();
  sortedCommands.forEach(cmd => {
    const groupId = cmd.groupId;
    if (!commandsByGroup.has(groupId)) {
      commandsByGroup.set(groupId, []);
    }
    commandsByGroup.get(groupId)!.push(cmd);
  });

  // 按分组order排序显示
  const groupedEntries: Array<[string | undefined, Command[]]> = [];
  
  // 先添加已排序的分组
  sortedGroups.forEach(group => {
    if (commandsByGroup.has(group.id)) {
      groupedEntries.push([group.id, commandsByGroup.get(group.id)!]);
    }
  });
  
  // 最后添加未分组
  if (commandsByGroup.has(undefined)) {
    groupedEntries.push([undefined, commandsByGroup.get(undefined)!]);
  }

  const selectedCount = commands.filter(cmd => cmd.selected).length;

  const getGroupColorClass = (color: string) => {
    const colorObj = GROUP_COLORS.find(c => c.value === color);
    return colorObj?.class || 'bg-gray-500';
  };

  return (
    <div className="space-y-4">
      {/* 麦克风权限被拒绝提示 */}
      {recordingError === 'permission-denied' && (
        <Alert variant="destructive">
          <AlertDescription>
            <div className="space-y-3">
              <p className="font-semibold">❌ 麦克风权限被拒绝</p>
              <p>录音功能需要您授予麦克风权限。请按以下步骤操作：</p>
              <ol className="list-decimal list-inside space-y-2 text-sm">
                <li>点击浏览器地址栏左侧的 <strong>🔒 锁图标</strong> 或 <strong>ⓘ 信息图标</strong></li>
                <li>找到 <strong>"麦克风"</strong> 权限设置</li>
                <li>将其设置为 <strong>"允许"</strong> 或 <strong>"询问"</strong></li>
                <li><strong>刷新页面</strong>（按 F5 或点击刷新按钮）</li>
                <li>再次点击"录音"按钮，在弹出的权限请求中选择<strong>"允许"</strong></li>
              </ol>
              <p className="text-sm text-gray-600 mt-2">
                💡 提示：如果您使用的是手机浏览器，请在系统设置中允许浏览器访问麦克风。
              </p>
              <Button 
                onClick={() => window.location.reload()} 
                size="sm"
                className="mt-2"
              >
                刷新页面
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* 其他录音错误提示 */}
      {recordingError && recordingError !== 'permission-denied' && (
        <Alert variant="destructive">
          <AlertDescription>{recordingError}</AlertDescription>
        </Alert>
      )}

      {/* 麦克风权限状态提示 */}
      {micPermission === 'prompt' && !recordingError && (
        <Alert>
          <AlertDescription>
            <div className="space-y-2">
              <p className="font-semibold">🎤 首次使用录音功能</p>
              <p className="text-sm">
                点击"录音"按钮时，浏览器会请求麦克风权限。请在弹出的提示中选择<strong>"允许"</strong>。
              </p>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {micPermission === 'granted' && !recordingError && commands.length > 0 && (
        <Alert className="bg-green-50 border-green-200">
          <AlertDescription className="text-green-800">
            ✓ 麦克风权限已授予，可以正常录音
          </AlertDescription>
        </Alert>
      )}

      {/* 批量操作工具栏 */}
      {selectedCount > 0 && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-4 sm:pt-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4">
              <div className="flex items-center gap-2">
                <CheckSquare className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                <span className="text-sm sm:text-base text-blue-900">已选 {selectedCount} 个</span>
              </div>
              <div className="flex gap-2 flex-1 w-full sm:w-auto">
                <Button
                  onClick={() => setShowBatchTools(!showBatchTools)}
                  variant="outline"
                  size="sm"
                  className="flex-1 sm:flex-none h-8 text-xs sm:text-sm"
                >
                  批量设置
                </Button>
                <Button
                  onClick={selectAll}
                  variant="ghost"
                  size="sm"
                  className="h-8 text-xs sm:text-sm"
                >
                  取消全选
                </Button>
              </div>
            </div>
            
            {showBatchTools && (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mt-3 sm:mt-4">
                <Label className="text-xs sm:text-sm">单次播放:</Label>
                <Input
                  type="number"
                  value={batchCount}
                  onChange={(e) => setBatchCount(e.target.value)}
                  className="w-full sm:w-20 h-8"
                  min="0"
                  placeholder="1"
                />
                <Button onClick={batchSetSessionCount} size="sm" className="h-8 text-xs sm:text-sm">
                  应用
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* 训练方案管理 */}
      {commands.length > 0 && (
        <Card className="bg-purple-50 border-purple-200">
          <CardHeader className="pb-3 sm:pb-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                  <Bookmark className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
                  训练方案
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm mt-1">
                  保存常用的训练配置
                </CardDescription>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <Dialog open={isPresetDialogOpen} onOpenChange={setIsPresetDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="flex-1 sm:flex-none h-8 text-xs sm:text-sm">
                      <Save className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                      保存配置
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>保存训练方案</DialogTitle>
                      <DialogDescription>
                        保存当前所有指令的单次训练播放次数配置
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label>方案名称</Label>
                        <Input
                          placeholder="例如：基础训练、强化训练"
                          value={presetName}
                          onChange={(e) => setPresetName(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>方案说明（可选）</Label>
                        <Textarea
                          placeholder="例如：适合日常训练使用"
                          value={presetDescription}
                          onChange={(e) => setPresetDescription(e.target.value)}
                          rows={3}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button onClick={savePreset} disabled={!presetName.trim()}>
                        保存方案
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
                
                {trainingPresets.length > 0 && (
                  <Button 
                    onClick={() => setShowPresetList(!showPresetList)}
                    variant={showPresetList ? "default" : "outline"}
                    size="sm"
                    className="flex-1 sm:flex-none h-8 text-xs sm:text-sm"
                  >
                    <BookmarkPlus className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                    方案 ({trainingPresets.length})
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          
          {showPresetList && trainingPresets.length > 0 && (
            <CardContent className="pt-0">
              <div className="space-y-2">
                {trainingPresets.map(preset => (
                  <div 
                    key={preset.id}
                    className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 p-3 bg-white rounded-lg border border-purple-200 hover:border-purple-400 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="truncate text-sm sm:text-base">{preset.name}</p>
                        <Badge variant="secondary" className="text-xs">
                          {Object.keys(preset.sessionCounts).length}
                        </Badge>
                      </div>
                      {preset.description && (
                        <p className="text-xs sm:text-sm text-gray-600 mt-1 truncate">{preset.description}</p>
                      )}
                      <p className="text-xs text-gray-400 mt-1 hidden sm:block">
                        {new Date(preset.createdAt).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => applyPreset(preset)}
                        size="sm"
                        variant="default"
                        className="flex-1 sm:flex-none h-8 text-xs sm:text-sm"
                      >
                        应用
                      </Button>
                      <Button
                        onClick={() => deletePreset(preset.id)}
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0"
                      >
                        <Trash2 className="w-3 h-3 sm:w-4 sm:h-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          )}
        </Card>
      )}

      {/* 分组管理 */}
      <Card>
        <CardHeader className="pb-3 sm:pb-6">
          <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
            <div>
              <CardTitle className="text-base sm:text-lg">指令分组</CardTitle>
              <CardDescription className="text-xs sm:text-sm mt-1">创建分组来组织指令</CardDescription>
            </div>
            <Dialog open={isGroupDialogOpen} onOpenChange={setIsGroupDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="w-full sm:w-auto h-8 text-xs sm:text-sm">
                  <FolderPlus className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                  新建分组
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>新建分组</DialogTitle>
                  <DialogDescription>为你的训练指令创建一个新分组</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>分组名称</Label>
                    <Input
                      placeholder="例如：基础动作、进阶技巧"
                      value={newGroupName}
                      onChange={(e) => setNewGroupName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addGroup()}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>分组颜色</Label>
                    <Select value={newGroupColor} onValueChange={setNewGroupColor}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {GROUP_COLORS.map(color => (
                          <SelectItem key={color.value} value={color.value}>
                            <div className="flex items-center gap-2">
                              <div className={`w-4 h-4 rounded ${color.class}`} />
                              {color.label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={addGroup}>创建分组</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        {groups.length > 0 && (
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {groups.map(group => (
                <div key={group.id} className="flex items-center gap-2 p-2 border rounded-lg bg-white">
                  <div className={`w-3 h-3 rounded-full ${getGroupColorClass(group.color)}`} />
                  {editingGroupId === group.id ? (
                    <div className="flex items-center gap-1">
                      <Input
                        value={editGroupName}
                        onChange={(e) => setEditGroupName(e.target.value)}
                        className="h-6 w-24 text-sm"
                        autoFocus
                        onBlur={() => {
                          if (editGroupName.trim()) {
                            updateGroupName(group.id, editGroupName);
                          } else {
                            setEditingGroupId(null);
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && editGroupName.trim()) {
                            updateGroupName(group.id, editGroupName);
                          }
                        }}
                      />
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => selectAllInGroup(group.id)}
                        className="text-sm hover:text-blue-600"
                      >
                        {group.name}
                      </button>
                      <Badge variant="secondary">
                        {commands.filter(cmd => cmd.groupId === group.id).length}
                      </Badge>
                    </>
                  )}
                  <Button
                    onClick={() => {
                      setEditingGroupId(group.id);
                      setEditGroupName(group.name);
                    }}
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                  >
                    <Edit2 className="w-3 h-3" />
                  </Button>
                  <Button
                    onClick={() => deleteGroup(group.id)}
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                  >
                    <Trash2 className="w-3 h-3 text-red-500" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        )}
      </Card>

      {/* 指令列表 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>训练指令列表</CardTitle>
              <CardDescription>
                点击指令右侧"单次 X 次"可设置单次训练播放次数；勾选指令后可批量设置
              </CardDescription>
            </div>
            <Button
              onClick={selectAll}
              variant="ghost"
              size="sm"
            >
              {commands.every(cmd => cmd.selected) ? (
                <>
                  <SquareIcon className="w-4 h-4 mr-2" />
                  取消全选
                </>
              ) : (
                <>
                  <CheckSquare className="w-4 h-4 mr-2" />
                  全选
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {groupedEntries.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                暂无训练指令，请添加指令开始使用
              </p>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleGroupDragEnd}
              >
                <SortableContext
                  items={sortedGroups.map(g => g.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {groupedEntries.map(([groupId, groupCommands]) => {
                    const group = groups.find(g => g.id === groupId);
                    const groupSelectedCount = groupCommands.filter(cmd => cmd.selected).length;
                    
                    return (
                      <div key={groupId || 'ungrouped'} className="space-y-3 mb-6">
                        {/* 分组标题（可拖动） */}
                        {group && (
                          <SortableGroupHeader
                            group={group}
                            groupCommands={groupCommands}
                            groupSelectedCount={groupSelectedCount}
                            onSelectAll={() => selectAllInGroup(groupId)}
                            onBatchSetSessionCount={(count) => batchSetSessionCountForGroup(groupId, count)}
                          />
                        )}
                        
                        {/* 未分组标题（不可拖动） */}
                        {!group && (
                          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg mb-3">
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => selectAllInGroup(undefined)}
                                className="flex items-center gap-2 text-gray-600 hover:text-blue-600"
                              >
                                <Folder className="w-4 h-4" />
                                <span>未分组</span>
                                <Badge variant="secondary">{groupCommands.length}</Badge>
                                {groupSelectedCount > 0 && (
                                  <Badge variant="default">{groupSelectedCount} 已选</Badge>
                                )}
                              </button>
                            </div>
                            
                            {/* 分组快捷批量设置 */}
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-gray-600">快速设置单次:</span>
                              {[1, 3, 5, 10].map(num => (
                                <Button
                                  key={num}
                                  onClick={() => batchSetSessionCountForGroup(groupId, num)}
                                  variant="outline"
                                  size="sm"
                                  className="h-7 px-2 text-xs"
                                >
                                  {num}次
                                </Button>
                              ))}
                            </div>
                          </div>
                        )}

                      {/* 分组内的指令 */}
                      <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleDragEnd}
                      >
                        <SortableContext
                          items={groupCommands.map(cmd => cmd.id)}
                          strategy={verticalListSortingStrategy}
                        >
                          {groupCommands.map((command) => (
                            <SortableCommandItem
                              key={command.id}
                              command={command}
                              isRecording={recordingCommandId === command.id}
                              onStartRecording={() => startRecording(command.id)}
                              onStopRecording={stopRecording}
                              onPlayAudio={() => playAudio(command.audioUrl!)}
                              onDelete={() => deleteCommand(command.id)}
                              onUpdateSessionCount={(count) => updateSessionCount(command.id, count)}
                              onToggleSelect={() => toggleCommandSelect(command.id)}
                              onEditGroup={() => {
                                setEditingCommandId(command.id);
                                setEditCommandGroup(command.groupId || 'none');
                              }}
                              groupColor={group?.color}
                              groups={groups}
                            />
                          ))}
                        </SortableContext>
                      </DndContext>
                    </div>
                  );
                })}
                </SortableContext>
              </DndContext>
            )}
          </div>

          <Dialog open={isCommandDialogOpen} onOpenChange={setIsCommandDialogOpen}>
            <DialogTrigger asChild>
              <Button className="w-full mt-4">
                <Plus className="w-4 h-4 mr-2" />
                添加指令
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>添加新指令</DialogTitle>
                <DialogDescription>
                  输入训练指令名称，如"投篮"、"突破"、"转身"等
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>指令名称</Label>
                  <Input
                    placeholder="指令名称"
                    value={newCommandName}
                    onChange={(e) => setNewCommandName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addCommand()}
                  />
                </div>
                {groups.length > 0 && (
                  <div className="space-y-2">
                    <Label>所属分组（可选）</Label>
                    <Select value={newCommandGroup} onValueChange={setNewCommandGroup}>
                      <SelectTrigger>
                        <SelectValue placeholder="选择分组或留空" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">无分组</SelectItem>
                        {groups.map(group => (
                          <SelectItem key={group.id} value={group.id}>
                            <div className="flex items-center gap-2">
                              <div className={`w-3 h-3 rounded-full ${getGroupColorClass(group.color)}`} />
                              {group.name}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button onClick={addCommand}>添加</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* 编辑指令分组对话框 */}
          <Dialog open={editingCommandId !== null} onOpenChange={(open) => {
            if (!open) {
              setEditingCommandId(null);
              setEditCommandGroup('');
            }
          }}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>修改指令分组</DialogTitle>
                <DialogDescription>
                  选择新的分组或设置为无分组
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>所属分组</Label>
                  <Select value={editCommandGroup} onValueChange={setEditCommandGroup}>
                    <SelectTrigger>
                      <SelectValue placeholder="选择分组" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">无分组</SelectItem>
                      {groups.map(group => (
                        <SelectItem key={group.id} value={group.id}>
                          <div className="flex items-center gap-2">
                            <div className={`w-3 h-3 rounded-full ${getGroupColorClass(group.color)}`} />
                            {group.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => {
                  setEditingCommandId(null);
                  setEditCommandGroup('');
                }}>
                  取消
                </Button>
                <Button onClick={() => {
                  if (editingCommandId) {
                    updateCommandGroup(editingCommandId, editCommandGroup);
                  }
                }}>
                  保存
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  );
}
