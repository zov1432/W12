import React, { useState, useEffect, useRef } from 'react';
import { Search, Clock, X, MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../hooks/use-toast';

const QuickActionsMenu = ({ isVisible, onClose, onActionSelect }) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [selectedAction, setSelectedAction] = useState(null);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  console.log('🎨 QuickActionsMenu render - isVisible:', isVisible, 'isAnimating:', isAnimating);

  useEffect(() => {
    console.log('🎨 QuickActionsMenu visibility changed:', isVisible);
    if (isVisible) {
      setIsAnimating(true);
    } else {
      setIsAnimating(false);
    }
  }, [isVisible]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        onClose();
      }
    };

    if (isVisible) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isVisible, onClose]);

  const handleActionClick = (actionType) => {
    setSelectedAction(actionType);
    
    setTimeout(() => {
      switch (actionType) {
        case 'search':
          handleSearch();
          break;
        case 'stories':
          handleStories();
          break;
        default:
          break;
      }
      onClose();
      setSelectedAction(null);
    }, 200);
  };

  const handleSearch = () => {
    toast({
      title: "🔍 Abriendo búsqueda...",
      description: "Navegando a la página de búsqueda",
    });
    
    navigate('/search');
    
    if (onActionSelect) {
      onActionSelect('search');
    }
  };

  const handleStories = () => {
    toast({
      title: "📸 Abriendo historias...",
      description: "Navegando a historias",
    });
    
    navigate('/moments');
    
    if (onActionSelect) {
      onActionSelect('stories');
    }
  };

  if (!isVisible && !isAnimating) {
    console.log('🎨 QuickActionsMenu not rendering - not visible and not animating');
    return null;
  }

  console.log('🎨 QuickActionsMenu RENDERING - isVisible:', isVisible, 'isAnimating:', isAnimating);

  const actions = [
    {
      id: 'search',
      icon: Search,
      label: 'Buscar',
      position: { x: -60, y: -60 }, // Arriba izquierda
    },
    {
      id: 'stories',
      icon: MessageCircle, // Cambiando a MessageCircle para historias como en la imagen
      label: 'Historias',
      position: { x: 60, y: -60 }, // Arriba derecha
    }
  ];

  return (
    <div 
      ref={menuRef}
      className="fixed inset-0 z-[10000] flex items-center justify-center"
      style={{ 
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 10000,
        pointerEvents: isVisible ? 'auto' : 'none',
      }}
    >
      {/* Overlay de fondo con efecto de desenfoque */}
      <div 
        className={`absolute inset-0 transition-all duration-300 ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)', // Safari support
        }}
        onClick={onClose}
      />

      {/* Contenedor del menú centrado */}
      <div className="relative">
        {/* Logo central */}
        <div 
          className={`w-16 h-16 rounded-full bg-white shadow-2xl flex items-center justify-center transition-all duration-300 ${
            isVisible ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
          }`}
          style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          }}
        >
          <img
            src="https://customer-assets.emergentagent.com/job_red-circle-edit/artifacts/7rnoyyyr_file_00000000f1a8620ab186d3fbdb296465.png"
            alt="Logo"
            className="w-8 h-8 object-contain rounded"
          />
        </div>

        {/* Botón cerrar en esquina superior derecha del logo */}
        <button
          onClick={onClose}
          className={`absolute -top-2 -right-2 w-6 h-6 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg ${
            isVisible ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
          }`}
          style={{ transitionDelay: '200ms' }}
        >
          <X size={14} className="text-white" />
        </button>

        {/* Botones de acción en círculo alrededor del logo */}
        {actions.map((action, index) => {
          const Icon = action.icon;
          const isSelected = selectedAction === action.id;
          const delay = index * 100 + 300; // Delay escalonado para animación
          
          return (
            <button
              key={action.id}
              onClick={() => handleActionClick(action.id)}
              className={`absolute w-14 h-14 rounded-full bg-white shadow-lg flex items-center justify-center transition-all duration-500 hover:scale-110 active:scale-95 ${
                isSelected ? 'scale-125 ring-4 ring-white/50' : ''
              }`}
              style={{ 
                left: `calc(50% + ${action.position.x}px - 28px)`, // 28px = 14px (half width)
                top: `calc(50% + ${action.position.y}px - 28px)`,  // 28px = 14px (half height)
                transform: isVisible 
                  ? `scale(${isSelected ? 1.25 : 1})` 
                  : 'scale(0)',
                transitionDelay: isVisible ? `${delay}ms` : '0ms',
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
              }}
            >
              <Icon 
                size={24} 
                className={`text-gray-700 transition-all duration-200 ${
                  isSelected ? 'scale-125' : 'hover:scale-110'
                }`} 
              />
              
              {/* Tooltip */}
              <div 
                className={`absolute -bottom-10 left-1/2 transform -translate-x-1/2 px-3 py-1 bg-black/80 text-white text-xs rounded-lg whitespace-nowrap transition-all duration-300 ${
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
                }`}
                style={{ transitionDelay: `${delay + 200}ms` }}
              >
                {action.label}
              </div>
            </button>
          );
        })}

        {/* Líneas de conexión animadas desde el centro */}
        <svg 
          className="absolute top-8 left-8 w-0 h-0 pointer-events-none"
          style={{ zIndex: -1 }}
        >
          {actions.map((action, index) => (
            <line
              key={`line-${action.id}`}
              x1="0"
              y1="0"
              x2={action.position.x}
              y2={action.position.y}
              stroke="rgba(255,255,255,0.3)"
              strokeWidth="2"
              strokeDasharray="4,4"
              className={`transition-all duration-700 ${
                isVisible ? 'opacity-60' : 'opacity-0'
              }`}
              style={{
                transitionDelay: isVisible ? `${index * 100 + 400}ms` : '0ms',
              }}
            />
          ))}
        </svg>
      </div>

      {/* Instrucciones de uso */}
      <div 
        className={`absolute bottom-20 left-1/2 transform -translate-x-1/2 px-4 py-2 bg-black/80 text-white text-sm rounded-lg whitespace-nowrap transition-all duration-300 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
        style={{ transitionDelay: '600ms' }}
      >
        Selecciona una acción rápida
      </div>
    </div>
  );
};

export default QuickActionsMenu;