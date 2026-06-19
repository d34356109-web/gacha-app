import React, { useState, useEffect } from 'react';
import { Settings, List, Home, Play, Plus, Trash2, User, Crown, ChevronLeft, Edit2, CheckCircle2, XCircle } from 'lucide-react';

// 預設資料：MINI TEEN 01 & 02
const initialMachines = [
  {
    id: 'm1',
    name: 'MINI TEEN 01 串接公仔',
    price: 150,
    image: 'https://images.unsplash.com/photo-1606167668511-8785bb327315?auto=format&fit=crop&q=80&w=400',
    items: [
      { id: '1-1', name: 'CHOITCHERRY (白兔)', total: 10, remaining: 10, color: 'bg-red-100 text-red-800 border-red-200' },
      { id: '1-2', name: 'JJONGTORAM (粉熊)', total: 10, remaining: 10, color: 'bg-pink-100 text-pink-800 border-pink-200' },
      { id: '1-3', name: 'SHUASUMI (小鹿)', total: 10, remaining: 10, color: 'bg-orange-100 text-orange-800 border-orange-200' },
      { id: '1-4', name: 'O.C.L. (疊疊貓)', total: 10, remaining: 10, color: 'bg-slate-100 text-slate-800 border-slate-200' },
      { id: '1-5', name: 'TAMTAN (小老虎)', total: 10, remaining: 10, color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
      { id: '1-6', name: 'FOXDUNGEE (藍狐)', total: 10, remaining: 10, color: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
      { id: '1-7', name: 'PPYOPULI (白精靈)', total: 10, remaining: 10, color: 'bg-gray-100 text-gray-800 border-gray-200' },
    ]
  },
  {
    id: 'm2',
    name: 'MINI TEEN 02 串接公仔',
    price: 150,
    image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&q=80&w=400',
    items: [
      { id: '2-1', name: 'THEpalee (青蛙)', total: 10, remaining: 10, color: 'bg-green-100 text-green-800 border-green-200' },
      { id: '2-2', name: 'KINJA (黃豆)', total: 10, remaining: 10, color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
      { id: '2-3', name: 'DOA (小黃狗)', total: 10, remaining: 10, color: 'bg-amber-100 text-amber-800 border-amber-200' },
      { id: '2-4', name: 'BBOOGYULI (橘子)', total: 10, remaining: 10, color: 'bg-orange-100 text-orange-800 border-orange-200' },
      { id: '2-5', name: 'NONVER (灰熊)', total: 10, remaining: 10, color: 'bg-zinc-100 text-zinc-800 border-zinc-200' },
      { id: '2-6', name: 'CHANDALEE (棕犬)', total: 10, remaining: 10, color: 'bg-stone-100 text-stone-800 border-stone-200' },
    ]
  }
];

export default function App() {
  const [role, setRole] = useState('boss'); // 'boss' 或 'guest'
  const [currentView, setCurrentView] = useState('lobby'); // lobby, machine, admin, records
  const [machines, setMachines] = useState(initialMachines);
  const [records, setRecords] = useState([]);
  const [selectedMachineId, setSelectedMachineId] = useState(null);

  // 抽獎相關狀態
  const [buyerName, setBuyerName] = useState('');
  const [drawCount, setDrawCount] = useState(1);
  const [drawResult, setDrawResult] = useState(null);

  // 管理相關狀態
  const [editingMachine, setEditingMachine] = useState(null);

  const selectedMachine = machines.find(m => m.id === selectedMachineId);
  const totalRemaining = selectedMachine?.items.reduce((sum, item) => sum + item.remaining, 0) || 0;

  // 切換身分時，如果在客人不可見的頁面，退回大廳
  useEffect(() => {
    if (role === 'guest' && (currentView === 'admin' || currentView === 'records')) {
      setCurrentView('lobby');
    }
  }, [role, currentView]);

  // 執行抽獎邏輯
  const handleDraw = () => {
    if (!buyerName.trim()) {
      alert("請輸入購買者名稱！");
      return;
    }
    if (drawCount <= 0 || drawCount > totalRemaining) {
      alert("抽數錯誤或庫存不足！");
      return;
    }

    let currentItems = JSON.parse(JSON.stringify(selectedMachine.items));
    let results = [];

    // 建立籤筒
    let pool = [];
    currentItems.forEach(item => {
      for (let i = 0; i < item.remaining; i++) {
        pool.push(item.id);
      }
    });

    // 隨機抽籤
    for (let i = 0; i < drawCount; i++) {
      const randomIndex = Math.floor(Math.random() * pool.length);
      const pickedId = pool.splice(randomIndex, 1)[0];
      
      const itemIndex = currentItems.findIndex(x => x.id === pickedId);
      currentItems[itemIndex].remaining -= 1;
      results.push({ ...currentItems[itemIndex] });
    }

    // 更新機台庫存
    const updatedMachines = machines.map(m => {
      if (m.id === selectedMachine.id) {
        return { ...m, items: currentItems };
      }
      return m;
    });
    setMachines(updatedMachines);

    // 紀錄
    const newRecord = {
      id: Date.now().toString(),
      time: new Date().toLocaleString(),
      machineName: selectedMachine.name,
      buyer: buyerName,
      count: drawCount,
      totalPrice: drawCount * selectedMachine.price,
      results: results
    };
    setRecords([newRecord, ...records]);
    setDrawResult(results);
    setBuyerName('');
    setDrawCount(1);
  };

  // 導覽列組件
  const Navbar = () => (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-2 font-bold text-xl text-indigo-600">
          <Play className="w-6 h-6" />
          <span>線上扭蛋代購系統</span>
        </div>
        
        <div className="flex items-center space-x-1 sm:space-x-4">
          <button 
            onClick={() => setCurrentView('lobby')}
            className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-sm font-medium ${currentView === 'lobby' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <Home className="w-4 h-4" /> <span className="hidden sm:inline">大廳</span>
          </button>

          {role === 'boss' && (
            <>
              <button 
                onClick={() => setCurrentView('records')}
                className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-sm font-medium ${currentView === 'records' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                <List className="w-4 h-4" /> <span className="hidden sm:inline">抽獎紀錄</span>
              </button>
              <button 
                onClick={() => setCurrentView('admin')}
                className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-sm font-medium ${currentView === 'admin' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                <Settings className="w-4 h-4" /> <span className="hidden sm:inline">後台管理</span>
              </button>
            </>
          )}

          {/* 身分切換按鈕 */}
          <div className="ml-4 pl-4 border-l">
            <button
              onClick={() => setRole(role === 'boss' ? 'guest' : 'boss')}
              className={`flex items-center space-x-1 px-3 py-2 rounded-full text-sm font-bold transition-colors ${
                role === 'boss' ? 'bg-amber-100 text-amber-800 border-amber-200' : 'bg-green-100 text-green-800 border-green-200'
              } border`}
            >
              {role === 'boss' ? <Crown className="w-4 h-4" /> : <User className="w-4 h-4" />}
              <span>{role === 'boss' ? '老闆模式' : '客人模式'}</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );

  // 畫面：大廳
  const renderLobby = () => (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">所有機台</h1>
        <p className="text-gray-500 mt-2">選擇一個機台開始扭蛋！</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {machines.map(machine => {
          const mRemaining = machine.items.reduce((s, i) => s + i.remaining, 0);
          const mTotal = machine.items.reduce((s, i) => s + i.total, 0);
          return (
            <div key={machine.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                 onClick={() => { setSelectedMachineId(machine.id); setCurrentView('machine'); }}>
              <div className="h-48 bg-gray-200 relative">
                {/* 假裝有圖片，真實應用可替換 image src */}
                <div className="absolute inset-0 bg-indigo-100 flex items-center justify-center text-indigo-300">
                  <Play className="w-16 h-16 opacity-50" />
                </div>
                {mRemaining === 0 && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <span className="text-white font-bold text-2xl tracking-widest transform -rotate-12 border-4 border-white px-4 py-2 rounded-xl">SOLD OUT</span>
                  </div>
                )}
              </div>
              <div className="p-5">
                <h3 className="font-bold text-xl text-gray-800 mb-2">{machine.name}</h3>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-indigo-600 font-semibold bg-indigo-50 px-2 py-1 rounded">單抽 ${machine.price}</span>
                  <span className="text-gray-500">剩餘 {mRemaining} / {mTotal} 顆</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  // 畫面：機台操作 (抽獎)
  const renderMachine = () => {
    if (!selectedMachine) return null;

    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <button onClick={() => setCurrentView('lobby')} className="flex items-center text-gray-500 hover:text-indigo-600 mb-6 transition-colors">
          <ChevronLeft className="w-5 h-5 mr-1" /> 回大廳
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 左側：獎項看板 (盲盒設計) */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end mb-6 pb-4 border-b">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">{selectedMachine.name}</h2>
                  <p className="text-gray-500 mt-1">機台總庫存剩餘：<span className="text-indigo-600 font-bold text-lg">{totalRemaining}</span> 顆</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedMachine.items.map(item => (
                  <div key={item.id} className={`p-4 rounded-xl border flex justify-between items-center ${item.color} ${role === 'guest' ? 'bg-white border-gray-200 text-gray-700' : ''}`}>
                    <div className="flex items-center">
                      <span className="font-bold">{item.name}</span>
                    </div>
                    {role === 'boss' ? (
                      <div className="text-right">
                        <div className="font-bold text-lg">{item.remaining} <span className="text-sm font-normal opacity-70">顆</span></div>
                      </div>
                    ) : (
                      <div className="text-right flex items-center space-x-1 opacity-60">
                        <span className="text-2xl font-black">?</span>
                        <span className="text-xs">隨機掉落</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 右側：操作台 */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-24">
              <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                {role === 'boss' ? <Crown className="w-5 h-5 mr-2 text-amber-500"/> : <Play className="w-5 h-5 mr-2 text-indigo-500"/>}
                {role === 'boss' ? '老闆代抽控制台' : '我要抽獎'}
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">購買者名稱 (或暱稱)</label>
                  <input 
                    type="text" 
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-gray-50 focus:bg-white transition-colors"
                    placeholder="例如：王小明"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">本次抽數</label>
                  <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden bg-gray-50">
                    <button onClick={() => setDrawCount(Math.max(1, drawCount - 1))} className="px-4 py-3 hover:bg-gray-200 font-bold">-</button>
                    <input 
                      type="number" 
                      value={drawCount}
                      onChange={(e) => setDrawCount(parseInt(e.target.value) || 1)}
                      className="w-full text-center py-3 bg-transparent font-bold text-lg outline-none"
                      min="1" max={totalRemaining}
                    />
                    <button onClick={() => setDrawCount(Math.min(totalRemaining, drawCount + 1))} className="px-4 py-3 hover:bg-gray-200 font-bold">+</button>
                  </div>
                </div>

                <div className="bg-indigo-50 rounded-xl p-4 my-6">
                  <div className="flex justify-between text-sm mb-1 text-indigo-800">
                    <span>單價</span>
                    <span>${selectedMachine.price}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-2 text-indigo-800">
                    <span>數量</span>
                    <span>x {drawCount}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg text-indigo-900 border-t border-indigo-200 pt-2">
                    <span>總金額</span>
                    <span>${selectedMachine.price * drawCount}</span>
                  </div>
                </div>

                <button 
                  onClick={handleDraw}
                  disabled={totalRemaining === 0}
                  className={`w-full py-4 rounded-xl font-bold text-lg shadow-sm transition-all
                    ${totalRemaining === 0 
                      ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                      : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-md active:transform active:scale-[0.98]'}`}
                >
                  {totalRemaining === 0 ? '已全數售完' : '確認開獎'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 抽獎結果彈窗 */}
        {drawResult && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl transform transition-all scale-100 animate-in zoom-in-95 duration-200">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">開獎結果</h2>
                <p className="text-gray-500 mt-1">{buyerName} 的戰利品</p>
              </div>
              
              <div className="max-h-64 overflow-y-auto space-y-2 mb-6 pr-2 custom-scrollbar">
                {drawResult.map((res, idx) => (
                  <div key={idx} className={`p-3 rounded-xl border flex justify-between items-center ${res.color}`}>
                    <span className="font-bold">第 {idx + 1} 抽</span>
                    <span className="font-bold">{res.name}</span>
                  </div>
                ))}
              </div>
              
              <button 
                onClick={() => setDrawResult(null)}
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-3 rounded-xl transition-colors"
              >
                關閉並繼續
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  // 畫面：抽獎紀錄
  const renderRecords = () => (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">抽獎紀錄</h1>
        <p className="text-gray-500 mt-2">所有的代抽交易明細</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="p-4 font-semibold text-gray-600">時間</th>
                <th className="p-4 font-semibold text-gray-600">機台</th>
                <th className="p-4 font-semibold text-gray-600">客人</th>
                <th className="p-4 font-semibold text-gray-600">抽數/金額</th>
                <th className="p-4 font-semibold text-gray-600">獲得商品</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr><td colSpan="5" className="p-8 text-center text-gray-400">尚無抽獎紀錄</td></tr>
              ) : (
                records.map(r => (
                  <tr key={r.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                    <td className="p-4 text-sm text-gray-500">{r.time}</td>
                    <td className="p-4 font-medium text-gray-800">{r.machineName}</td>
                    <td className="p-4 font-bold text-indigo-600">{r.buyer}</td>
                    <td className="p-4">
                      <div className="font-bold">{r.count} 抽</div>
                      <div className="text-sm text-gray-500">${r.totalPrice}</div>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1">
                        {r.results.map((res, i) => (
                          <span key={i} className="inline-block px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded border">
                            {res.name}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // 畫面：後台管理
  const renderAdmin = () => {
    // 簡易儲存邏輯：實作直接修改 quantities
    const handleUpdateItem = (machineId, itemId, field, value) => {
      setMachines(machines.map(m => {
        if (m.id === machineId) {
          return {
            ...m,
            items: m.items.map(i => i.id === itemId ? { ...i, [field]: Number(value) } : i)
          };
        }
        return m;
      }));
    };

    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">後台管理</h1>
            <p className="text-gray-500 mt-2">管理您的機台與庫存</p>
          </div>
          <button className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-bold flex items-center shadow-sm hover:bg-indigo-700">
            <Plus className="w-5 h-5 mr-1" /> 新增機台
          </button>
        </div>

        <div className="space-y-8">
          {machines.map(machine => (
            <div key={machine.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="bg-gray-50 p-4 border-b flex justify-between items-center">
                <div className="font-bold text-lg text-gray-800">{machine.name}</div>
                <div className="flex space-x-2">
                  <span className="bg-white border px-3 py-1 rounded-lg text-sm text-gray-600">單抽 ${machine.price}</span>
                </div>
              </div>
              <div className="p-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="text-gray-500">
                      <th className="pb-2 font-medium">款式名稱</th>
                      <th className="pb-2 font-medium w-32">總庫存</th>
                      <th className="pb-2 font-medium w-32">剩餘數量</th>
                      <th className="pb-2 font-medium w-16 text-center">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {machine.items.map(item => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="py-3 pr-4 font-medium">{item.name}</td>
                        <td className="py-3 pr-4">
                          <input type="number" className="w-full border rounded px-2 py-1 outline-none focus:border-indigo-500" 
                                 value={item.total} onChange={(e) => handleUpdateItem(machine.id, item.id, 'total', e.target.value)} />
                        </td>
                        <td className="py-3 pr-4">
                          <input type="number" className="w-full border rounded px-2 py-1 outline-none focus:border-indigo-500" 
                                 value={item.remaining} onChange={(e) => handleUpdateItem(machine.id, item.id, 'remaining', e.target.value)} />
                        </td>
                        <td className="py-3 text-center">
                          <button className="text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4 mx-auto" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="mt-4 pt-4 border-t">
                  <button className="text-sm text-indigo-600 font-medium hover:text-indigo-800 flex items-center">
                    <Plus className="w-4 h-4 mr-1" /> 新增款式
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 pb-20">
      <Navbar />
      <main>
        {currentView === 'lobby' && renderLobby()}
        {currentView === 'machine' && renderMachine()}
        {currentView === 'records' && renderRecords()}
        {currentView === 'admin' && renderAdmin()}
      </main>
    </div>
  );
}