import React, { useState, useEffect } from 'react';
import { RotateCcw, Plus, Trash2, Info, Settings, BarChart3, Cpu, Monitor, Zap, AlertCircle, CheckCircle, Activity, Package } from 'lucide-react';

const MemoryVisualizationTool = () => {
  const [technique, setTechnique] = useState('dynamic');
  const [processes, setProcesses] = useState([]);
  const [memory, setMemory] = useState([]);
  const [processCounter, setProcessCounter] = useState(1);
  const [newProcessSize, setNewProcessSize] = useState(50);
  const [newProcessName, setNewProcessName] = useState('');
  const [stats, setStats] = useState({ allocated: 0, free: 0, fragmented: 0 });
  const [showInfo, setShowInfo] = useState(false);
  const [selectedBlock, setSelectedBlock] = useState(null);
  const [allocationStrategy, setAllocationStrategy] = useState('first-fit');
  const [history, setHistory] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [autoAllocate, setAutoAllocate] = useState(false);
  const [viewMode, setViewMode] = useState('blocks');

  const MEMORY_SIZE = 1000;
  const COLORS = [
    { bg: 'bg-gradient-to-br from-blue-400 to-blue-600', border: 'border-blue-500', text: 'text-blue-600', light: 'bg-blue-50' },
    { bg: 'bg-gradient-to-br from-emerald-400 to-emerald-600', border: 'border-emerald-500', text: 'text-emerald-600', light: 'bg-emerald-50' },
    { bg: 'bg-gradient-to-br from-red-400 to-red-600', border: 'border-red-500', text: 'text-red-600', light: 'bg-red-50' },
    { bg: 'bg-gradient-to-br from-amber-400 to-amber-600', border: 'border-amber-500', text: 'text-amber-600', light: 'bg-amber-50' },
    { bg: 'bg-gradient-to-br from-purple-400 to-purple-600', border: 'border-purple-500', text: 'text-purple-600', light: 'bg-purple-50' },
    { bg: 'bg-gradient-to-br from-pink-400 to-pink-600', border: 'border-pink-500', text: 'text-pink-600', light: 'bg-pink-50' },
    { bg: 'bg-gradient-to-br from-indigo-400 to-indigo-600', border: 'border-indigo-500', text: 'text-indigo-600', light: 'bg-indigo-50' },
    { bg: 'bg-gradient-to-br from-orange-400 to-orange-600', border: 'border-orange-500', text: 'text-orange-600', light: 'bg-orange-50' },
    { bg: 'bg-gradient-to-br from-cyan-400 to-cyan-600', border: 'border-cyan-500', text: 'text-cyan-600', light: 'bg-cyan-50' },
    { bg: 'bg-gradient-to-br from-teal-400 to-teal-600', border: 'border-teal-500', text: 'text-teal-600', light: 'bg-teal-50' }
  ];

  const addNotification = (message, type = 'info') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 3000);
  };

  const initializeMemory = () => {
    let initialMemory = [];
    
    if (technique === 'paging') {
      for (let i = 0; i < MEMORY_SIZE; i += 50) {
        initialMemory.push({
          id: null,
          start: i,
          size: 50,
          type: 'free',
          pageNumber: i / 50
        });
      }
    } else if (technique === 'segmentation') {
      const segments = [
        { name: 'Code', start: 0, size: 250 },
        { name: 'Data', start: 250, size: 250 },
        { name: 'Stack', start: 500, size: 250 },
        { name: 'Heap', start: 750, size: 250 }
      ];
      
      segments.forEach(seg => {
        initialMemory.push({
          id: null,
          start: seg.start,
          size: seg.size,
          type: 'free',
          segment: seg.name
        });
      });
    } else {
      initialMemory.push({
        id: null,
        start: 0,
        size: MEMORY_SIZE,
        type: 'free'
      });
    }
    
    setMemory(initialMemory);
    setProcesses([]);
    setProcessCounter(1);
    setHistory([]);
    setSelectedBlock(null);
    addNotification('Memory system initialized', 'success');
  };

  useEffect(() => {
    initializeMemory();
  }, [technique]);

  useEffect(() => {
    const allocated = memory.filter(block => block.type === 'allocated').reduce((sum, block) => sum + block.size, 0);
    const free = memory.filter(block => block.type === 'free').reduce((sum, block) => sum + block.size, 0);
    const fragmented = memory.filter(block => block.type === 'free').length - 1;
    setStats({ allocated, free, fragmented: Math.max(0, fragmented) });
  }, [memory]);

  const findMemoryBlock = (size) => {
    const freeBlocks = memory.map((block, index) => ({ block, index })).filter(({ block }) => block.type === 'free' && block.size >= size);
    
    if (freeBlocks.length === 0) return -1;

    if (allocationStrategy === 'first-fit') {
      return freeBlocks[0].index;
    } else if (allocationStrategy === 'best-fit') {
      return freeBlocks.reduce((best, current) => 
        current.block.size < best.block.size ? current : best
      ).index;
    } else if (allocationStrategy === 'worst-fit') {
      return freeBlocks.reduce((worst, current) => 
        current.block.size > worst.block.size ? current : worst
      ).index;
    }
    return freeBlocks[0].index;
  };

  const allocateMemory = (size, processId) => {
    const blockIndex = findMemoryBlock(size);
    
    if (blockIndex === -1) return false;

    const newMemory = [...memory];
    const block = newMemory[blockIndex];

    if (block.size > size) {
      const remainingBlock = {
        ...block,
        start: block.start + size,
        size: block.size - size
      };
      newMemory.splice(blockIndex + 1, 0, remainingBlock);
    }
    
    newMemory[blockIndex] = {
      ...block,
      id: processId,
      size: size,
      type: 'allocated'
    };

    setMemory(newMemory);
    return true;
  };

  const deallocateMemory = (processId) => {
    let newMemory = memory.map(block => 
      block.id === processId 
        ? { ...block, id: null, type: 'free' }
        : block
    );

    const merged = [];
    for (let i = 0; i < newMemory.length; i++) {
      const current = newMemory[i];
      
      if (current.type === 'free' && merged.length > 0 && merged[merged.length - 1].type === 'free') {
        const prev = merged[merged.length - 1];
        if (prev.start + prev.size === current.start && 
            (!current.segment || prev.segment === current.segment)) {
          prev.size += current.size;
        } else {
          merged.push(current);
        }
      } else {
        merged.push(current);
      }
    }

    setMemory(merged);
  };

  const addProcess = () => {
    if (newProcessSize <= 0 || newProcessSize > MEMORY_SIZE) {
      addNotification('Invalid process size (1-1000 KB)', 'error');
      return;
    }

    const processId = processCounter;
    const processName = newProcessName || `Process-${processId}`;
    const success = allocateMemory(newProcessSize, processId);
    
    if (success) {
      const newProcess = {
        id: processId,
        name: processName,
        size: newProcessSize,
        colorScheme: COLORS[(processId - 1) % COLORS.length],
        startTime: new Date().toLocaleTimeString(),
        allocatedAt: Date.now(),
        status: 'running'
      };
      
      setProcesses([...processes, newProcess]);
      setProcessCounter(processCounter + 1);
      setNewProcessName('');
      
      setHistory(prev => [...prev, {
        time: new Date().toLocaleTimeString(),
        action: 'ALLOCATE',
        process: processName,
        size: newProcessSize,
        strategy: allocationStrategy
      }]);
      
      addNotification(`${processName} allocated (${newProcessSize} KB)`, 'success');
    } else {
      addNotification('Allocation failed! No contiguous memory available', 'error');
      
      setHistory(prev => [...prev, {
        time: new Date().toLocaleTimeString(),
        action: 'FAILED',
        process: processName,
        size: newProcessSize,
        strategy: allocationStrategy
      }]);
    }
  };

  const removeProcess = (processId) => {
    const process = processes.find(p => p.id === processId);
    deallocateMemory(processId);
    setProcesses(processes.filter(p => p.id !== processId));
    
    if (selectedBlock?.id === processId) {
      setSelectedBlock(null);
    }
    
    setHistory(prev => [...prev, {
      time: new Date().toLocaleTimeString(),
      action: 'DEALLOCATE',
      process: process?.name,
      size: process?.size
    }]);
    
    addNotification(`${process?.name} deallocated`, 'info');
  };

  const defragmentMemory = () => {
    const allocatedBlocks = memory.filter(b => b.type === 'allocated');
    const totalFree = memory.filter(b => b.type === 'free').reduce((sum, b) => sum + b.size, 0);
    
    let newMemory = [];
    let currentPos = 0;
    
    allocatedBlocks.forEach(block => {
      newMemory.push({
        ...block,
        start: currentPos
      });
      currentPos += block.size;
    });
    
    if (totalFree > 0) {
      newMemory.push({
        id: null,
        start: currentPos,
        size: totalFree,
        type: 'free'
      });
    }
    
    setMemory(newMemory);
    addNotification('Memory defragmented successfully', 'success');
    
    setHistory(prev => [...prev, {
      time: new Date().toLocaleTimeString(),
      action: 'DEFRAGMENT',
      process: 'System'
    }]);
  };

  const reset = () => {
    initializeMemory();
    setNewProcessName('');
    setAutoAllocate(false);
  };

  const generateRandomProcess = () => {
    const sizes = [25, 50, 75, 100, 125, 150, 200];
    const names = ['Chrome', 'VSCode', 'Spotify', 'Discord', 'Terminal', 'Calculator', 'Notepad', 'Browser', 'IDE', 'Database'];
    
    setNewProcessSize(sizes[Math.floor(Math.random() * sizes.length)]);
    setNewProcessName(names[Math.floor(Math.random() * names.length)]);
  };

  useEffect(() => {
    let interval;
    if (autoAllocate) {
      interval = setInterval(() => {
        generateRandomProcess();
        setTimeout(() => addProcess(), 100);
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [autoAllocate, processes, newProcessSize, newProcessName]);

  const renderMemoryBlock = (block, index) => {
    const height = Math.max((block.size / MEMORY_SIZE) * 480, 25);
    const process = processes.find(p => p.id === block.id);
    const isSelected = selectedBlock?.start === block.start && selectedBlock?.id === block.id;
    
    return (
      <div
        key={`${index}-${block.id}-${block.start}`}
        onClick={() => setSelectedBlock(block)}
        className={`
          border-2 flex items-center justify-center text-sm font-medium transition-all duration-300 
          cursor-pointer relative group overflow-hidden
          ${block.type === 'free' 
            ? 'bg-gradient-to-br from-gray-50 to-gray-100 border-gray-300 text-gray-600 hover:from-gray-100 hover:to-gray-200' 
            : `${process?.colorScheme.bg || 'bg-gray-400'} ${process?.colorScheme.border || 'border-gray-400'} text-white shadow-md hover:shadow-lg`
          }
          ${isSelected ? 'ring-4 ring-yellow-400 scale-105 z-10' : ''}
        `}
        style={{ height: `${height}px`, minHeight: '25px' }}
      >
        <div className="text-center px-2 relative z-10">
          {block.type === 'free' ? (
            <div>
              <div className="text-xs opacity-75">Available</div>
              <div className="font-bold">{block.size} KB</div>
            </div>
          ) : (
            <div>
              <div className="font-bold truncate text-xs" style={{maxWidth: '100px'}}>{process?.name || `P${block.id}`}</div>
              <div className="text-xs opacity-90">{block.size} KB</div>
            </div>
          )}
        </div>
        
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-200"></div>
      </div>
    );
  };

  const renderMemoryMap = () => {
    return (
      <div className="space-y-1">
        {memory.map((block, index) => {
          const process = processes.find(p => p.id === block.id);
          const widthPercent = (block.size / MEMORY_SIZE) * 100;
          
          return (
            <div key={index} className="flex items-center space-x-2 text-xs">
              <div className="w-16 text-gray-500 font-mono">0x{block.start.toString(16).toUpperCase().padStart(4, '0')}</div>
              <div className="flex-1 h-8 flex items-center">
                <div
                  className={`h-full flex items-center px-2 rounded ${
                    block.type === 'free' 
                      ? 'bg-gray-200 text-gray-600' 
                      : `${process?.colorScheme.bg} text-white`
                  } transition-all duration-300`}
                  style={{ width: `${widthPercent}%`, minWidth: '60px' }}
                >
                  <span className="truncate">
                    {block.type === 'free' ? 'Free' : process?.name} ({block.size} KB)
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Notifications */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {notifications.map(notif => (
          <div
            key={notif.id}
            className={`px-4 py-3 rounded-lg shadow-lg border-l-4 flex items-center space-x-2 ${
              notif.type === 'success' ? 'bg-green-50 border-green-500 text-green-800' :
              notif.type === 'error' ? 'bg-red-50 border-red-500 text-red-800' :
              'bg-blue-50 border-blue-500 text-blue-800'
            }`}
          >
            {notif.type === 'success' && <CheckCircle size={16} />}
            {notif.type === 'error' && <AlertCircle size={16} />}
            {notif.type === 'info' && <Info size={16} />}
            <span className="text-sm font-medium">{notif.message}</span>
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="bg-white shadow-lg border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl shadow-lg">
                <Monitor className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Memory Management System
                </h1>
                <p className="text-sm text-gray-600">Advanced Memory Allocation Visualizer</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="text-right text-xs">
                <div className="text-gray-500">Active Processes</div>
                <div className="font-bold text-lg text-gray-800">{processes.length}</div>
              </div>
              <button
                onClick={() => setShowInfo(!showInfo)}
                className={`p-2 rounded-lg transition-all ${showInfo ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 hover:bg-gray-200'}`}
              >
                <Info size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Info Panel */}
        {showInfo && (
          <div className="mb-6 bg-white rounded-2xl shadow-xl border p-6">
            <div className="grid md:grid-cols-3 gap-6">
              {['dynamic', 'paging', 'segmentation'].map(tech => {
                const info = {
                  dynamic: { title: 'Dynamic Partitioning', icon: Activity, desc: 'Variable-sized contiguous blocks' },
                  paging: { title: 'Paging', icon: Package, desc: 'Fixed-size pages (50 KB each)' },
                  segmentation: { title: 'Segmentation', icon: Cpu, desc: 'Logical memory segments' }
                };
                const Icon = info[tech].icon;
                
                return (
                  <div key={tech} className={`p-4 rounded-xl border-2 transition-all ${technique === tech ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}>
                    <div className="flex items-center space-x-2 mb-2">
                      <Icon size={20} className={technique === tech ? 'text-blue-600' : 'text-gray-600'} />
                      <h4 className="font-semibold">{info[tech].title}</h4>
                    </div>
                    <p className="text-sm text-gray-600">{info[tech].desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Control Panel */}
        <div className="bg-white rounded-2xl shadow-xl border mb-6 p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2">
              <Settings className="w-5 h-5 text-gray-600" />
              <h2 className="text-xl font-semibold text-gray-800">Control Center</h2>
            </div>
            
            <div className="flex items-center space-x-4">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoAllocate}
                  onChange={(e) => setAutoAllocate(e.target.checked)}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="text-sm font-medium text-gray-700">Auto-allocate</span>
              </label>
              
              <button
                onClick={defragmentMemory}
                disabled={stats.fragmented === 0}
                className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                <Zap size={14} />
                <span>Defragment</span>
              </button>
              
              <button
                onClick={reset}
                className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-lg hover:from-gray-600 hover:to-gray-700 transition-all text-sm"
              >
                <RotateCcw size={14} />
                <span>Reset</span>
              </button>
            </div>
          </div>
          
          <div className="grid md:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Memory Technique</label>
              <select
                value={technique}
                onChange={(e) => setTechnique(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm"
              >
                <option value="dynamic">Dynamic Partitioning</option>
                <option value="paging">Paging System</option>
                <option value="segmentation">Segmentation</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Allocation Strategy</label>
              <select
                value={allocationStrategy}
                onChange={(e) => setAllocationStrategy(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm"
              >
                <option value="first-fit">First Fit</option>
                <option value="best-fit">Best Fit</option>
                <option value="worst-fit">Worst Fit</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Size (KB)</label>
              <input
                type="number"
                value={newProcessSize}
                onChange={(e) => setNewProcessSize(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm"
                min="1"
                max="500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Process Name</label>
              <input
                type="text"
                value={newProcessName}
                onChange={(e) => setNewProcessName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm"
                placeholder="Enter name..."
              />
            </div>

            <div className="flex flex-col space-y-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Actions</label>
              <div className="flex space-x-2">
                <button
                  onClick={addProcess}
                  className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all shadow-md hover:shadow-lg text-sm"
                >
                  <Plus size={14} />
                  <span>Add</span>
                </button>
                
                <button
                  onClick={generateRandomProcess}
                  className="px-3 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all text-sm"
                  title="Generate random process"
                >
                  <Zap size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Memory Visualization */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl shadow-xl border p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-2">
                  <Cpu className="w-5 h-5 text-gray-600" />
                  <h2 className="text-xl font-semibold text-gray-800">Memory Visualization</h2>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setViewMode('blocks')}
                    className={`px-3 py-1 rounded-lg text-sm transition-all ${viewMode === 'blocks' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}
                    >
                    Blocks
                  </button>
                  <button
                    onClick={() => setViewMode('map')}
                    className={`px-3 py-1 rounded-lg text-sm transition-all ${viewMode === 'map' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}
                  >
                    Map
                  </button>
                </div>
              </div>
              
              {viewMode === 'blocks' ? (
                <>
                  <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 mb-4">
                    <div 
                      className="bg-white rounded-lg shadow-inner border-2 border-gray-200 overflow-hidden"
                      style={{ height: '480px' }}
                    >
                      {memory.map((block, index) => renderMemoryBlock(block, index))}
                    </div>
                  </div>
                  
                  <div className="flex justify-between text-xs text-gray-400 px-2">
                    <span>0x0000</span>
                    <span>0x{(MEMORY_SIZE/4).toString(16).toUpperCase()}</span>
                    <span>0x{(MEMORY_SIZE/2).toString(16).toUpperCase()}</span>
                    <span>0x{(3*MEMORY_SIZE/4).toString(16).toUpperCase()}</span>
                    <span>0x{MEMORY_SIZE.toString(16).toUpperCase()}</span>
                  </div>
                </>
              ) : (
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 max-h-96 overflow-y-auto">
                  {renderMemoryMap()}
                </div>
              )}
            </div>

            {/* Selected Block Details */}
            {selectedBlock && (
              <div className="bg-white rounded-2xl shadow-xl border p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Block Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-500 mb-1">Type</div>
                    <div className="font-semibold capitalize">{selectedBlock.type}</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-500 mb-1">Size</div>
                    <div className="font-semibold">{selectedBlock.size} KB</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-500 mb-1">Start Address</div>
                    <div className="font-mono text-sm">0x{selectedBlock.start.toString(16).toUpperCase()}</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-500 mb-1">End Address</div>
                    <div className="font-mono text-sm">0x{(selectedBlock.start + selectedBlock.size).toString(16).toUpperCase()}</div>
                  </div>
                  {selectedBlock.segment && (
                    <div className="p-3 bg-gray-50 rounded-lg col-span-2">
                      <div className="text-xs text-gray-500 mb-1">Segment</div>
                      <div className="font-semibold">{selectedBlock.segment}</div>
                    </div>
                  )}
                  {selectedBlock.pageNumber !== undefined && (
                    <div className="p-3 bg-gray-50 rounded-lg col-span-2">
                      <div className="text-xs text-gray-500 mb-1">Page Number</div>
                      <div className="font-semibold">{selectedBlock.pageNumber}</div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Allocation History */}
            <div className="bg-white rounded-2xl shadow-xl border p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Allocation History</h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {history.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-4">No history yet</p>
                ) : (
                  history.slice().reverse().map((entry, index) => (
                    <div key={index} className={`p-3 rounded-lg border-l-4 ${
                      entry.action === 'ALLOCATE' ? 'bg-green-50 border-green-500' :
                      entry.action === 'DEALLOCATE' ? 'bg-blue-50 border-blue-500' :
                      entry.action === 'DEFRAGMENT' ? 'bg-purple-50 border-purple-500' :
                      'bg-red-50 border-red-500'
                    }`}>
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-semibold text-sm">{entry.action}</div>
                          <div className="text-xs text-gray-600">{entry.process}</div>
                          {entry.size && <div className="text-xs text-gray-500">{entry.size} KB</div>}
                          {entry.strategy && <div className="text-xs text-gray-500 capitalize">{entry.strategy.replace('-', ' ')}</div>}
                        </div>
                        <div className="text-xs text-gray-400">{entry.time}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Memory Statistics */}
            <div className="bg-white rounded-2xl shadow-xl border p-6">
              <div className="flex items-center space-x-2 mb-4">
                <BarChart3 className="w-5 h-5 text-gray-600" />
                <h3 className="text-lg font-semibold text-gray-800">Statistics</h3>
              </div>
              
              <div className="space-y-4">
                <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-xl border border-green-200">
                  <div className="text-xs text-green-600 font-medium mb-1">Allocated Memory</div>
                  <div className="font-mono text-2xl font-bold text-green-700">{stats.allocated}</div>
                  <div className="text-xs text-green-600">KB</div>
                </div>
                
                <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200">
                  <div className="text-xs text-blue-600 font-medium mb-1">Free Memory</div>
                  <div className="font-mono text-2xl font-bold text-blue-700">{stats.free}</div>
                  <div className="text-xs text-blue-600">KB</div>
                </div>
                
                <div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border border-purple-200">
                  <div className="text-xs text-purple-600 font-medium mb-1">Memory Utilization</div>
                  <div className="font-mono text-2xl font-bold text-purple-700">
                    {((stats.allocated / MEMORY_SIZE) * 100).toFixed(1)}%
                  </div>
                </div>
                
                <div className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl border border-orange-200">
                  <div className="text-xs text-orange-600 font-medium mb-1">Fragmentation</div>
                  <div className="font-mono text-2xl font-bold text-orange-700">{stats.fragmented}</div>
                  <div className="text-xs text-orange-600">Free blocks</div>
                </div>

                {/* Visual Progress Bar */}
                <div className="pt-2">
                  <div className="flex justify-between text-xs text-gray-600 mb-2">
                    <span>Memory Usage</span>
                    <span>{((stats.allocated / MEMORY_SIZE) * 100).toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-green-400 via-green-500 to-green-600 h-3 transition-all duration-500 shadow-inner"
                      style={{ width: `${(stats.allocated / MEMORY_SIZE) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Active Processes */}
            <div className="bg-white rounded-2xl shadow-xl border p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <Cpu className="w-5 h-5 text-gray-600" />
                  <h3 className="text-lg font-semibold text-gray-800">Processes</h3>
                </div>
                <div className="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-1 rounded">
                  {processes.length}/{Math.floor(MEMORY_SIZE / 25)}
                </div>
              </div>
              
              <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
                {processes.length === 0 ? (
                  <div className="text-center py-8">
                    <Cpu className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-sm text-gray-500">No active processes</p>
                    <p className="text-xs text-gray-400 mt-1">Add a process to get started</p>
                  </div>
                ) : (
                  processes.map(process => (
                    <div 
                      key={process.id} 
                      className={`group relative p-3 rounded-xl border-2 transition-all hover:shadow-md ${
                        selectedBlock?.id === process.id 
                          ? `${process.colorScheme.border} ${process.colorScheme.light}` 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3 flex-1">
                          <div className={`w-3 h-3 ${process.colorScheme.bg} rounded-full mt-1 shadow-sm flex-shrink-0`}></div>
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold text-sm text-gray-800 truncate">{process.name}</div>
                            <div className="flex items-center space-x-2 mt-1">
                              <span className="text-xs text-gray-500">PID: {process.id}</span>
                              <span className="text-xs text-gray-400">•</span>
                              <span className="text-xs font-mono text-gray-600">{process.size} KB</span>
                            </div>
                            <div className="text-xs text-gray-400 mt-1">
                              Started: {process.startTime}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => removeProcess(process.id)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all flex-shrink-0"
                          title="Terminate process"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl shadow-xl border border-indigo-200 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <button
                  onClick={() => {
                    setNewProcessSize(100);
                    setNewProcessName('Small Process');
                    setTimeout(addProcess, 100);
                  }}
                  className="w-full px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 rounded-lg border border-gray-300 transition-all text-sm font-medium"
                >
                  Add Small (100 KB)
                </button>
                <button
                  onClick={() => {
                    setNewProcessSize(250);
                    setNewProcessName('Medium Process');
                    setTimeout(addProcess, 100);
                  }}
                  className="w-full px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 rounded-lg border border-gray-300 transition-all text-sm font-medium"
                >
                  Add Medium (250 KB)
                </button>
                <button
                  onClick={() => {
                    setNewProcessSize(500);
                    setNewProcessName('Large Process');
                    setTimeout(addProcess, 100);
                  }}
                  className="w-full px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 rounded-lg border border-gray-300 transition-all text-sm font-medium"
                >
                  Add Large (500 KB)
                </button>
                <button
                  onClick={() => {
                    processes.forEach(p => removeProcess(p.id));
                  }}
                  disabled={processes.length === 0}
                  className="w-full px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-all text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Clear All Processes
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemoryVisualizationTool;