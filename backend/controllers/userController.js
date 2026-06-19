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

const signup = (req, res) => {
  console.log("Signup logic will go here");
  res.status(200).json({ message: "Signup route" });
};

const signin = (req, res) => {
  console.log("Signin logic will go here");
  res.status(200).json({ message: "Signin route" });
};

const signout = (req, res) => {
  console.log("Signout logic will go here");
  res.status(200).json({ message: "Signout route" });
};

module.exports = {
  getUsers,
  signup,
  signin,
  signout,
};