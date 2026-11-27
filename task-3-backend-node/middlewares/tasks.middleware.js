import { tasks } from "../store/localData.js";

export function If_ID_Exists(req, res, next) {
  const { id } = req.params;
  if (!id) {
    res.status(404).json({
      status: false,
      message: `Please give valid id as this id ${id} is not valid`,
    });
  } else if (!tasks.some((task) => task.id === Number(id))) {
    res.status(404).json({
      status: false,
      message: `Tasks of Id ${id} not found.`,
    });
  } else next();
}
