import express from 'express';

const app = express();

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
})

app.get('/hello/:name', (req, res) => {
    res.json({ message: `Hi ${req.params.name}` });
});

const PORT = 4000;
app.listen(PORT, () => {
    console.log(`API running on http://localhost:${PORT}`);
});