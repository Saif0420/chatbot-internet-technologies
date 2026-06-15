const getUsers = (req, res) => {
  res.status(200).json({
    success: true,
    message: "Users fetched successfully",
    data: [
      {
        id: 1,
        name: "Muhammad Saif",
      },
      {
        id: 2,
        name: "Umair Ali",
      },
    ],
  });
};

module.exports = {
  getUsers,
};