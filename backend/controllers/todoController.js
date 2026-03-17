import Todo from '../models/Todo.js';

export const getTodos = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const todos = await Todo.find().sort({ createdAt: -1 }).skip(skip).limit(limit);
    const total = await Todo.countDocuments();

    res.json({
      todos,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalTodos: total,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching todos', error: error.message });
  }
};

export const createTodo = async (req, res) => {
  try {
    const { title, description, status } = req.body;
    
    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const todo = new Todo({ title, description, status });
    const savedTodo = await todo.save();
    
    res.status(201).json(savedTodo);
  } catch (error) {
    res.status(400).json({ message: 'Error creating todo', error: error.message });
  }
};

export const updateTodo = async (req, res) => {
  try {
    const { title, description, status } = req.body;
    
    const updatedTodo = await Todo.findByIdAndUpdate(
      req.params.id,
      { title, description, status },
      { new: true, runValidators: true }
    );

    if (!updatedTodo) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    res.json(updatedTodo);
  } catch (error) {
    res.status(400).json({ message: 'Error updating todo', error: error.message });
  }
};

export const deleteTodo = async (req, res) => {
  try {
    const deletedTodo = await Todo.findByIdAndDelete(req.params.id);
    
    if (!deletedTodo) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    res.json({ message: 'Todo deleted successfully', todo: deletedTodo });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting todo', error: error.message });
  }
};
