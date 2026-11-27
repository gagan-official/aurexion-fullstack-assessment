import { tasks } from "../store/localData.js";

export function GET_Tasks(req, res) {
  res.status(200).json({
    tasks,
    status: true,
    message: "Successfully Fetched all tasks",
  });
}

export function POST_Tasks(req, res) {
  const bodyKeys = ["id", "title", "description", "status"];

  // Checking if body AND all required keys exists:
  if (req.body && bodyKeys.some((key) => req.body?.[key])) {
    // Checking if same id appeared:
    if (tasks.find((task) => task.id === Number(req.body.id)))
      res.status(400).json({
        status: false,
        message: `Id ${req.body.id} already exists! Please give another id`,
      });
    // Else update the local data and send the 201 status:
    else {
      tasks.push(req.body);
      res.status(201).json({
        status: true,
        message: "Successfully Updated all tasks",
      });
    }
    // If no required fields are there then return 400 status with required fields included in message:
  } else {
    const requiredKeys = bodyKeys.filter((key) => !req.body?.[key]);
    const message = `${requiredKeys.reduce((statement, key) => (statement = statement + ", " + key))} are required.`;
    res.status(400).json({ status: false, message });
  }
}

export function PATCH_Tasks(req, res) {
  const { id } = req.params;
  if (!req.body.status) {
    res.status(400).json({
      status: false,
      message: "Status field is required.",
    });
  } else {
    const found = tasks.find((task) => task.id === Number(id));
    const index = tasks.indexOf(found);
    tasks[index].status = req.body.status;
    res.status(201).json({
      status: true,
      message: `Successfully updated id ${id}`,
    });
  }
}

export function DELETE_Tasks(req, res) {
  const { id } = req.params;
  if (id) {
    const found = tasks.find((task) => task.id === Number(id));
    const index = tasks.indexOf(found);
    console.log(found, index);
    tasks.splice(Number(index), 1)
    res.status(201).json({
      status: true,
      message: `Successfully deleted id ${id}`,
    });
  }
}
