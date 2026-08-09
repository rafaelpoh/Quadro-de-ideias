/**
 * quadro-desenhos.js - Módulo do Quadro de Desenho
 * Utiliza Canvas API nativa, ES Modules e Delegação de Eventos.
 */

import { qs, delegate, safeSetStorage, safeGetStorage } from "./utils.js";

const STORAGE_KEY_DRAWING = "savedDrawing";

function initDrawingBoard() {
  const canvas = qs("#drawingCanvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const colorPicker = qs("#colorPicker");
  const toolbar = qs("#toolbar");

  let isDrawing = false;
  let history = [];
  let historyStep = -1;
  let currentTool = "brush"; // Ferramenta padrão
  let lastPos = null;
  let lineStartPos = null;

  function resizeCanvas() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    loadLocalDrawing();
    initHistory();
  }

  function setActiveTool(toolName) {
    currentTool = toolName;
    const toolButtons = toolbar.querySelectorAll("[data-tool]");
    toolButtons.forEach((button) => {
      if (button.dataset.tool === toolName) {
        button.classList.add("active");
      } else {
        button.classList.remove("active");
      }
    });
  }

  function getEventPos(evt) {
    const rect = canvas.getBoundingClientRect();
    let touch;
    if (evt.touches && evt.touches.length > 0) {
      touch = evt.touches[0];
    } else if (evt.changedTouches && evt.changedTouches.length > 0) {
      touch = evt.changedTouches[0];
    }

    if (touch) {
      return { x: touch.clientX - rect.left, y: touch.clientY - rect.top };
    }
    if (evt.clientX !== undefined && evt.clientY !== undefined) {
      return { x: evt.clientX - rect.left, y: evt.clientY - rect.top };
    }
    return null;
  }

  function startPosition(e) {
    if (e.type.startsWith("touch") && currentTool !== "bucket") {
      e.preventDefault();
    }
    if (currentTool === "bucket") return;

    isDrawing = true;
    saveHistory();
    lastPos = getEventPos(e);
    if (currentTool === "line") {
      lineStartPos = lastPos;
    }
    draw(e);
  }

  function endPosition(e) {
    if (e.type.startsWith("touch") && currentTool !== "bucket") {
      e.preventDefault();
    }
    if (currentTool === "bucket") return;

    if (currentTool === "line" && isDrawing && lineStartPos) {
      const pos = getEventPos(e);
      if (pos) {
        drawLine(lineStartPos, pos);
      }
    }
    isDrawing = false;
    ctx.beginPath();
    lastPos = null;
    lineStartPos = null;
    saveDrawingLocally();
  }

  function drawLine(start, end) {
    ctx.globalCompositeOperation = "source-over";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.strokeStyle = colorPicker ? colorPicker.value : "#000000";
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
  }

  function eraseInCircle(x, y, radius, colorToErase) {
    const startX = Math.floor(Math.max(0, x - radius));
    const startY = Math.floor(Math.max(0, y - radius));
    const endX = Math.ceil(Math.min(canvas.width, x + radius));
    const endY = Math.ceil(Math.min(canvas.height, y + radius));
    const width = endX - startX;
    const height = endY - startY;

    if (width <= 0 || height <= 0) return;

    const imageData = ctx.getImageData(startX, startY, width, height);
    const data = imageData.data;
    const tolerance = 20;

    for (let i = 0; i < height; i++) {
      for (let j = 0; j < width; j++) {
        const currentX = startX + j;
        const currentY = startY + i;
        const dx = currentX - x;
        const dy = currentY - y;

        if (dx * dx + dy * dy <= radius * radius) {
          const index = (i * width + j) * 4;
          const r = data[index];
          const g = data[index + 1];
          const b = data[index + 2];

          if (
            Math.abs(r - colorToErase[0]) < tolerance &&
            Math.abs(g - colorToErase[1]) < tolerance &&
            Math.abs(b - colorToErase[2]) < tolerance
          ) {
            data[index + 3] = 0; // Transparente
          }
        }
      }
    }
    ctx.putImageData(imageData, startX, startY);
  }

  function bresenhamLine(x0, y0, x1, y1, callback) {
    x0 = Math.floor(x0);
    y0 = Math.floor(y0);
    x1 = Math.floor(x1);
    y1 = Math.floor(y1);

    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;

    while (true) {
      callback(x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        x0 += sx;
      }
      if (e2 < dx) {
        err += dx;
        y0 += sy;
      }
    }
  }

  function hexToRgba(hex) {
    let r = 0, g = 0, b = 0, a = 255;
    if (hex.length === 4) {
      r = parseInt(hex[1] + hex[1], 16);
      g = parseInt(hex[2] + hex[2], 16);
      b = parseInt(hex[3] + hex[3], 16);
    } else if (hex.length === 7) {
      r = parseInt(hex.substring(1, 3), 16);
      g = parseInt(hex.substring(3, 5), 16);
      b = parseInt(hex.substring(5, 7), 16);
    }
    return [r, g, b, a];
  }

  function draw(e) {
    if (e.type.startsWith("touch") && currentTool !== "bucket") {
      e.preventDefault();
    }
    if (!isDrawing || currentTool === "bucket") return;

    const pos = getEventPos(e);
    if (!pos) return;

    const currentColor = colorPicker ? colorPicker.value : "#000000";

    if (currentTool === "brush") {
      ctx.globalCompositeOperation = "source-over";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.strokeStyle = currentColor;

      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
    } else if (currentTool === "eraser") {
      if (lastPos) {
        const colorToErase = hexToRgba(currentColor);
        const eraserWidth = 12;
        bresenhamLine(lastPos.x, lastPos.y, pos.x, pos.y, (x, y) => {
          eraseInCircle(x, y, eraserWidth / 2, colorToErase);
        });
      }
    } else if (currentTool === "line" && lineStartPos) {
      if (historyStep >= 0 && history[historyStep]) {
        ctx.putImageData(history[historyStep], 0, 0);
      }
      drawLine(lineStartPos, pos);
    }

    lastPos = pos;
  }

  function initHistory() {
    historyStep = 0;
    history = [ctx.getImageData(0, 0, canvas.width, canvas.height)];
  }

  function saveHistory() {
    historyStep++;
    if (historyStep < history.length) {
      history.length = historyStep;
    }
    history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
  }

  function undo() {
    if (historyStep > 0) {
      historyStep--;
      ctx.putImageData(history[historyStep], 0, 0);
      saveDrawingLocally();
    }
  }

  function saveDrawingLocally() {
    const imageData = canvas.toDataURL("image/png");
    safeSetStorage(STORAGE_KEY_DRAWING, imageData);
  }

  function loadLocalDrawing() {
    const savedDrawing = safeGetStorage(STORAGE_KEY_DRAWING);
    if (savedDrawing) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
      };
      img.src = savedDrawing;
    }
  }

  function downloadDrawing() {
    const image = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = image;
    link.download = "meu-desenho.png";
    link.click();
  }

  function handleCanvasClick(e) {
    if (currentTool === "bucket") {
      saveHistory();
      const pos = getEventPos(e);
      if (pos && colorPicker) {
        floodFill(Math.floor(pos.x), Math.floor(pos.y), colorPicker.value);
        saveDrawingLocally();
      }
    }
  }

  function floodFill(startX, startY, fillColor) {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const startColor = getPixelColor(imageData, startX, startY);
    const newColor = hexToRgba(fillColor);

    if (colorsMatch(startColor, newColor)) return;

    const width = canvas.width;
    const height = canvas.height;
    const stack = [[startX, startY]];

    while (stack.length) {
      const [x, y] = stack.pop();
      let ly = y;

      while (ly >= 0 && colorsMatch(getPixelColor(imageData, x, ly), startColor)) {
        ly--;
      }
      ly++;

      let reachedLeft = false;
      let reachedRight = false;

      while (ly < height && colorsMatch(getPixelColor(imageData, x, ly), startColor)) {
        setPixelColor(imageData, x, ly, newColor);

        if (x > 0) {
          if (colorsMatch(getPixelColor(imageData, x - 1, ly), startColor)) {
            if (!reachedLeft) {
              stack.push([x - 1, ly]);
              reachedLeft = true;
            }
          } else if (reachedLeft) {
            reachedLeft = false;
          }
        }

        if (x < width - 1) {
          if (colorsMatch(getPixelColor(imageData, x + 1, ly), startColor)) {
            if (!reachedRight) {
              stack.push([x + 1, ly]);
              reachedRight = true;
            }
          } else if (reachedRight) {
            reachedRight = false;
          }
        }

        ly++;
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }

  function getPixelColor(imageData, x, y) {
    const index = (y * canvas.width + x) * 4;
    return [
      imageData.data[index],
      imageData.data[index + 1],
      imageData.data[index + 2],
      imageData.data[index + 3],
    ];
  }

  function setPixelColor(imageData, x, y, color) {
    const index = (y * canvas.width + x) * 4;
    imageData.data[index] = color[0];
    imageData.data[index + 1] = color[1];
    imageData.data[index + 2] = color[2];
    imageData.data[index + 3] = color[3];
  }

  function colorsMatch(c1, c2) {
    return c1[0] === c2[0] && c1[1] === c2[1] && c1[2] === c2[2] && c1[3] === c2[3];
  }

  // --- Delegação de Eventos na Toolbar ---
  if (toolbar) {
    delegate(toolbar, "click", "[data-tool]", (event, button) => {
      const tool = button.dataset.tool;
      if (tool) setActiveTool(tool);
    });

    delegate(toolbar, "click", "#undo-button", () => undo());
    delegate(toolbar, "click", "#saveLocalButton", () => {
      saveDrawingLocally();
      alert("Desenho salvo no navegador com sucesso!");
    });
    delegate(toolbar, "click", "#saveButton", () => downloadDrawing());
    delegate(toolbar, "click", "#clear-canvas", () => {
      saveHistory();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      localStorage.removeItem(STORAGE_KEY_DRAWING);
    });
  }

  // --- Event Listeners do Canvas ---
  window.addEventListener("resize", resizeCanvas);
  canvas.addEventListener("mousedown", startPosition);
  canvas.addEventListener("mouseup", endPosition);
  canvas.addEventListener("mousemove", draw);
  canvas.addEventListener("mouseleave", endPosition);
  canvas.addEventListener("click", handleCanvasClick);

  canvas.addEventListener("touchstart", startPosition, { passive: false });
  canvas.addEventListener("touchend", endPosition, { passive: false });
  canvas.addEventListener("touchmove", draw, { passive: false });

  // Inicialização
  resizeCanvas();
  setActiveTool("brush");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initDrawingBoard);
} else {
  initDrawingBoard();
}
