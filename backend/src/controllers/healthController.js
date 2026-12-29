export function getHealth(req, res) {
  res.json({
    status: 'ok',
    service: 'hms-backend',
    timestamp: new Date().toISOString(),
  });
}
