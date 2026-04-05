import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useGame } from '../context/GameContext';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const { login, register, auth, logout, syncToServer, syncFromServer, isSyncing } = useGame();
  const [mode, setMode] = useState<'login' | 'register' | 'sync'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const result = await login(username, password);
        if (result.success) {
          onClose();
        } else {
          setError(result.error || '登录失败');
        }
      } else if (mode === 'register') {
        const result = await register(username, password);
        if (result.success) {
          setMode('login');
          setError('');
        } else {
          setError(result.error || '注册失败');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSyncToServer = async () => {
    setLoading(true);
    await syncToServer();
    setLoading(false);
  };

  const handleSyncFromServer = async () => {
    setLoading(true);
    await syncFromServer();
    setLoading(false);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[70] flex items-center justify-center"
        style={{ background: 'rgba(0,0,0,0.85)' }}
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="rounded-2xl overflow-hidden"
          style={{
            width: 400,
            background: 'linear-gradient(160deg, rgba(10,4,20,0.99) 0%, rgba(22,10,40,0.99) 50%, rgba(10,4,20,0.99) 100%)',
            border: '1px solid rgba(212,160,23,0.5)',
            boxShadow: '0 0 60px rgba(212,160,23,0.2)',
          }}
        >
          <div style={{ height: 3, background: 'linear-gradient(to right, transparent, #d4a017, #f0c040, #d4a017, transparent)' }} />

          <div className="p-6">
            <div className="text-center mb-6">
              <div style={{ fontSize: 40, marginBottom: 8 }}>👑</div>
              <h2 style={{ color: '#f5e6c8', fontSize: 20, fontWeight: 700, letterSpacing: 2 }}>
                {auth.isLoggedIn ? '账户管理' : '龙虾王朝'}
              </h2>
              <p style={{ color: 'rgba(245,230,200,0.5)', fontSize: 12, marginTop: 4 }}>
                {auth.isLoggedIn ? `欢迎，${auth.username}` : '登录以同步游戏进度'}
              </p>
            </div>

            {auth.isLoggedIn ? (
              <div className="space-y-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSyncToServer}
                  disabled={isSyncing || loading}
                  className="w-full py-3 rounded-xl"
                  style={{
                    background: 'linear-gradient(135deg, #27ae60, #2ecc71)',
                    color: '#fff',
                    fontSize: 14,
                    fontWeight: 600,
                    border: 'none',
                    cursor: isSyncing || loading ? 'wait' : 'pointer',
                    opacity: isSyncing || loading ? 0.7 : 1,
                  }}
                >
                  {loading ? '同步中...' : '☁️ 上传存档到云端'}
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSyncFromServer}
                  disabled={isSyncing || loading}
                  className="w-full py-3 rounded-xl"
                  style={{
                    background: 'linear-gradient(135deg, #3498db, #2980b9)',
                    color: '#fff',
                    fontSize: 14,
                    fontWeight: 600,
                    border: 'none',
                    cursor: isSyncing || loading ? 'wait' : 'pointer',
                    opacity: isSyncing || loading ? 0.7 : 1,
                  }}
                >
                  {loading ? '加载中...' : '📥 从云端下载存档'}
                </motion.button>

                <div style={{ height: 1, background: 'rgba(212,160,23,0.2)', margin: '12px 0' }} />

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    logout();
                    onClose();
                  }}
                  className="w-full py-3 rounded-xl"
                  style={{
                    background: 'rgba(231,76,60,0.2)',
                    border: '1px solid rgba(231,76,60,0.5)',
                    color: '#e74c3c',
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  退出登录
                </motion.button>
              </div>
            ) : (
              <>
                <div className="flex mb-4" style={{ gap: 8 }}>
                  <button
                    onClick={() => setMode('login')}
                    className="flex-1 py-2 rounded-lg"
                    style={{
                      background: mode === 'login' ? 'rgba(212,160,23,0.2)' : 'transparent',
                      border: `1px solid ${mode === 'login' ? '#d4a017' : 'rgba(212,160,23,0.3)'}`,
                      color: mode === 'login' ? '#f5e6c8' : 'rgba(245,230,200,0.5)',
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    登录
                  </button>
                  <button
                    onClick={() => setMode('register')}
                    className="flex-1 py-2 rounded-lg"
                    style={{
                      background: mode === 'register' ? 'rgba(212,160,23,0.2)' : 'transparent',
                      border: `1px solid ${mode === 'register' ? '#d4a017' : 'rgba(212,160,23,0.3)'}`,
                      color: mode === 'register' ? '#f5e6c8' : 'rgba(245,230,200,0.5)',
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    注册
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3">
                  <div>
                    <label style={{ color: 'rgba(245,230,200,0.6)', fontSize: 11, marginBottom: 4, display: 'block' }}>
                      用户名
                    </label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      className="w-full px-4 py-2.5 rounded-lg"
                      style={{
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(212,160,23,0.3)',
                        color: '#f5e6c8',
                        fontSize: 14,
                        outline: 'none',
                      }}
                      placeholder="请输入用户名"
                    />
                  </div>

                  <div>
                    <label style={{ color: 'rgba(245,230,200,0.6)', fontSize: 11, marginBottom: 4, display: 'block' }}>
                      密码
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="w-full px-4 py-2.5 rounded-lg"
                      style={{
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(212,160,23,0.3)',
                        color: '#f5e6c8',
                        fontSize: 14,
                        outline: 'none',
                      }}
                      placeholder="请输入密码"
                    />
                  </div>

                  {error && (
                    <div style={{ color: '#e74c3c', fontSize: 12, textAlign: 'center' }}>
                      {error}
                    </div>
                  )}

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl"
                    style={{
                      background: 'linear-gradient(135deg, #b8860b, #d4a017, #f0c040)',
                      color: '#1a0a00',
                      fontSize: 14,
                      fontWeight: 700,
                      border: 'none',
                      cursor: loading ? 'wait' : 'pointer',
                      opacity: loading ? 0.7 : 1,
                    }}
                  >
                    {loading ? '处理中...' : mode === 'login' ? '登录' : '注册'}
                  </motion.button>
                </form>
              </>
            )}

            <button
              onClick={onClose}
              className="w-full mt-4 py-2 rounded-lg"
              style={{
                background: 'transparent',
                border: '1px solid rgba(212,160,23,0.3)',
                color: 'rgba(245,230,200,0.5)',
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              关闭
            </button>
          </div>

          <div style={{ height: 3, background: 'linear-gradient(to right, transparent, #d4a017, #f0c040, #d4a017, transparent)' }} />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
