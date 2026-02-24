const express = require('express');
const cors = require('cors');
const { nanoid } = require('nanoid');

const app = express();
const port = 3000;

let parts = [
  {
    id: nanoid(6),
    name: 'Рычаг передний LADA Vesta',
    price: 1890,
    category: 'Подвеска',
    inStock: true
  },
  {
    id: nanoid(6),
    name: 'Колодки тормозные передние LADA Vesta',
    price: 1450,
    category: 'Тормозная система',
    inStock: true
  },
  {
    id: nanoid(6),
    name: 'Амортизатор передний LADA Vesta',
    price: 3200,
    category: 'Подвеска',
    inStock: false
  }
];

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  res.on('finish', () => {
    console.log(
      `[${new Date().toISOString()}] [${req.method}] ${res.statusCode} ${req.path}`
    );
    if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
      console.log('Body:', req.body);
    }
  });
  next();
});

function findPartOr404(id, res) {
  const part = parts.find(p => p.id === id);
  if (!part) {
    res.status(404).json({ error: 'Запчасть не найдена' });
    return null;
  }
  return part;
}

app.post('/api/parts', (req, res) => {
  const { name, price, category, inStock } = req.body;

  if (!name || price === undefined) {
    return res.status(400).json({ error: 'name и price обязательны' });
  }

  const newPart = {
    id: nanoid(6),
    name: name.trim(),
    price: Number(price),
    category: (category || 'Прочее').trim(),
    inStock: Boolean(inStock)
  };

  parts.push(newPart);
  res.status(201).json(newPart);
});

app.get('/api/parts', (req, res) => {
  res.json(parts);
});

app.get('/api/parts/:id', (req, res) => {
  const id = req.params.id;
  const part = findPartOr404(id, res);
  if (!part) return;
  res.json(part);
});

app.patch('/api/parts/:id', (req, res) => {
  const id = req.params.id;
  const part = findPartOr404(id, res);
  if (!part) return;

  if (
    req.body?.name === undefined &&
    req.body?.price === undefined &&
    req.body?.category === undefined &&
    req.body?.inStock === undefined
  ) {
    return res.status(400).json({ error: 'Нечего обновлять' });
  }

  const { name, price, category, inStock } = req.body;

  if (name !== undefined) part.name = name.trim();
  if (price !== undefined) part.price = Number(price);
  if (category !== undefined) part.category = category.trim();
  if (inStock !== undefined) part.inStock = Boolean(inStock);

  res.json(part);
});

app.delete('/api/parts/:id', (req, res) => {
  const id = req.params.id;

  const exists = parts.some(p => p.id === id);
  if (!exists) {
    return res.status(404).json({ error: 'Запчасть не найдена' });
  }

  parts = parts.filter(p => p.id !== id);
  res.status(204).send();
});

app.use((req, res) => {
  res.status(404).json({ error: 'Маршрут не найден' });
});

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

app.listen(port, () => {
  console.log(`Сервер Lada Detal запущен на http://localhost:${port}`);
});
