const getHealth = (req, res) => {
  res.status(200).json({
    success: true,
    message: "ExpensePro API is running successfully",
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
};

export { getHealth };