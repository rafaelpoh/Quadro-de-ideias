import { useRef, useState, useEffect, useCallback } from 'react';
import type { DrawingTool, Point } from '../types';
import { executeFloodFill } from '../utils/floodFill';
import { hexToRgba, bresenhamLine, eraseInCircle, drawStraightLine, downloadCanvas } from '../utils/canvasDrawing';

const STORAGE_KEY_DRAWING = 'savedDrawing';
const MAX_HISTORY = 25;

export function useDrawingCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tool, setTool] = useState<DrawingTool>('brush');
  const [color, setColor] = useState<string>('#000000');
  const [strokeWidth, setStrokeWidth] = useState<number>(5);
  const [canUndo, setCanUndo] = useState<boolean>(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved'>('idle');

  const isDrawingRef = useRef<boolean>(false);
  const lastPosRef = useRef<Point | null>(null);
  const lineStartPosRef = useRef<Point | null>(null);
  const lineSnapshotRef = useRef<ImageData | null>(null);
  const historyRef = useRef<ImageData[]>([]);
  const historyIndexRef = useRef<number>(-1);

  // Helper para salvar estado no histórico de desfazer
  const pushHistory = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
    // Descarta histórico posterior se estiver no meio da pilha
    const newHistory = historyRef.current.slice(0, historyIndexRef.current + 1);
    newHistory.push(snapshot);

    if (newHistory.length > MAX_HISTORY) {
      newHistory.shift();
    }

    historyRef.current = newHistory;
    historyIndexRef.current = newHistory.length - 1;
    setCanUndo(historyIndexRef.current > 0);
  }, []);

  // Salvar no localStorage
  const saveToStorage = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL('image/png');
      localStorage.setItem(STORAGE_KEY_DRAWING, dataUrl);
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (err) {
      console.error('[Canvas Storage Error]', err);
    }
  }, []);

  // Obter posição ajustada do evento (mouse ou touch)
  const getEventPosition = useCallback((e: MouseEvent | TouchEvent | React.MouseEvent | React.TouchEvent): Point | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();

    let clientX: number | undefined;
    let clientY: number | undefined;

    if ('touches' in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else if ('changedTouches' in e && e.changedTouches.length > 0) {
      clientX = e.changedTouches[0].clientX;
      clientY = e.changedTouches[0].clientY;
    } else if ('clientX' in e) {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    if (clientX === undefined || clientY === undefined) return null;

    // Escala para resolução interna do canvas
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }, []);

  // Início do desenho
  const handleStart = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pos = getEventPosition(e);
    if (!pos) return;

    if (tool === 'bucket') {
      pushHistory();
      const rgba = hexToRgba(color);
      executeFloodFill(ctx, Math.floor(pos.x), Math.floor(pos.y), rgba);
      saveToStorage();
      return;
    }

    isDrawingRef.current = true;
    lastPosRef.current = pos;

    if (tool === 'line') {
      lineStartPosRef.current = pos;
      lineSnapshotRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
    } else if (tool === 'brush') {
      pushHistory();
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = strokeWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, strokeWidth / 2, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.restore();
    } else if (tool === 'eraser') {
      pushHistory();
      const rgba = hexToRgba(color);
      eraseInCircle(ctx, pos.x, pos.y, strokeWidth * 2, rgba);
    }
  }, [tool, color, strokeWidth, getEventPosition, pushHistory, saveToStorage]);

  // Movimento de desenho
  const handleMove = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pos = getEventPosition(e);
    if (!pos || !lastPosRef.current) return;

    if (tool === 'brush') {
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = strokeWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = color;

      ctx.beginPath();
      ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
      ctx.restore();
    } else if (tool === 'eraser') {
      const rgba = hexToRgba(color);
      bresenhamLine(lastPosRef.current.x, lastPosRef.current.y, pos.x, pos.y, (x, y) => {
        eraseInCircle(ctx, x, y, strokeWidth * 2, rgba);
      });
    } else if (tool === 'line' && lineStartPosRef.current) {
      // Pré-visualização da linha restaurando o snapshot capturado no início do traço
      if (lineSnapshotRef.current) {
        ctx.putImageData(lineSnapshotRef.current, 0, 0);
      }
      drawStraightLine(ctx, lineStartPosRef.current, pos, color, strokeWidth);
    }

    lastPosRef.current = pos;
  }, [tool, color, strokeWidth, getEventPosition]);

  // Fim do desenho
  const handleEnd = useCallback((e?: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (tool === 'line' && lineStartPosRef.current) {
      const pos = (e ? getEventPosition(e) : null) ?? lastPosRef.current;
      if (lineSnapshotRef.current) {
        ctx.putImageData(lineSnapshotRef.current, 0, 0);
      }
      if (pos) {
        pushHistory();
        drawStraightLine(ctx, lineStartPosRef.current, pos, color, strokeWidth);
      }
    }

    isDrawingRef.current = false;
    lastPosRef.current = null;
    lineStartPosRef.current = null;
    lineSnapshotRef.current = null;
    saveToStorage();
  }, [tool, color, strokeWidth, getEventPosition, pushHistory, saveToStorage]);

  // Desfazer (Undo)
  const handleUndo = useCallback(() => {
    if (historyIndexRef.current <= 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    historyIndexRef.current -= 1;
    const previousSnapshot = historyRef.current[historyIndexRef.current];
    if (previousSnapshot) {
      ctx.putImageData(previousSnapshot, 0, 0);
      setCanUndo(historyIndexRef.current > 0);
      saveToStorage();
    }
  }, [saveToStorage]);

  // Limpar tela
  const handleClear = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    localStorage.removeItem(STORAGE_KEY_DRAWING);
    lineSnapshotRef.current = null;
    historyRef.current = [];
    historyIndexRef.current = -1;
    pushHistory();
    setCanUndo(false);
    setSaveStatus('idle');
  }, [pushHistory]);

  // Download do desenho em PNG
  const handleDownload = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    downloadCanvas(canvas, 'quadro-de-desenho.png');
  }, []);

  // Inicialização e redimensionamento inteligente
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const setupCanvas = () => {
      const parent = canvas.parentElement;
      if (!parent) return;

      const rect = parent.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const prevDataUrl = canvas.toDataURL('image/png');

      canvas.width = rect.width;
      canvas.height = rect.height;

      // Recuperar desenho salvo
      const savedData = localStorage.getItem(STORAGE_KEY_DRAWING);
      const targetSource = savedData || (prevDataUrl !== 'data:,' ? prevDataUrl : null);

      if (targetSource) {
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 0, 0);
          pushHistory();
        };
        img.src = targetSource;
      } else {
        pushHistory();
      }
    };

    setupCanvas();

    const resizeObserver = new ResizeObserver(() => {
      // Debounce do resize para manter estabilidade
      setupCanvas();
    });

    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, [pushHistory]);

  // Bloqueia rolagem/zoom nativo do navegador ao tocar no canvas em dispositivos móveis
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const preventTouchScroll = (e: TouchEvent) => {
      e.preventDefault();
    };

    canvas.addEventListener('touchstart', preventTouchScroll, { passive: false });
    canvas.addEventListener('touchmove', preventTouchScroll, { passive: false });

    return () => {
      canvas.removeEventListener('touchstart', preventTouchScroll);
      canvas.removeEventListener('touchmove', preventTouchScroll);
    };
  }, []);

  return {
    canvasRef,
    tool,
    setTool,
    color,
    setColor,
    strokeWidth,
    setStrokeWidth,
    canUndo,
    saveStatus,
    handleStart,
    handleMove,
    handleEnd,
    handleUndo,
    handleClear,
    handleDownload,
    saveToStorage,
  };
}
