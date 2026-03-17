import React from 'react';
import { Pencil, Trash2, CheckCircle, Circle, Clock } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteTodo, updateTodo } from '../services/api';
import toast from 'react-hot-toast';

const StatusIcon = ({ status, isPending }) => {
  if (isPending) return <Clock className="text-slate-300 animate-spin" size={20} strokeWidth={2} />;
  
  switch (status) {
    case 'Completed':
      return <CheckCircle className="text-emerald-500" size={20} strokeWidth={2.5} />;
    case 'In-Progress':
      return <Clock className="text-indigo-500" size={20} strokeWidth={2.5} />;
    default:
      return <Circle className="text-slate-300 group-hover:text-slate-400 transition-colors" size={20} strokeWidth={2.5} />;
  }
};

const TodoList = ({ todos, loading, isError, setCurrentTodo, pagination, setPagination }) => {
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: deleteTodo,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => updateTodo(id, data),
  });

  const handleDelete = async (id) => {
    if (window.confirm('Delete this task?')) {
      try {
        await deleteMutation.mutateAsync(id);
        toast.success('Task deleted');
        queryClient.invalidateQueries({ queryKey: ['todos'] });
        
        if (todos.length === 1 && pagination.currentPage > 1) {
          setPagination(prev => ({ ...prev, currentPage: prev.currentPage - 1 }));
        }
      } catch (error) {
        toast.error('Failed to delete');
      }
    }
  };

  const handleStatusToggle = async (todo) => {
    const statuses = ['Pending', 'In-Progress', 'Completed'];
    const currentIndex = statuses.indexOf(todo.status);
    const nextStatus = statuses[(currentIndex + 1) % statuses.length];

    try {
      await updateMutation.mutateAsync({ 
        id: todo._id, 
        data: { ...todo, status: nextStatus } 
      });
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    } catch (error) {
      toast.error('Update failed');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-slate-200 border-t-indigo-600 rounded-full animate-spin"></div>
        <p className="mt-4 text-slate-400 font-bold text-xs uppercase tracking-widest">Loading</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-10 rounded-2xl bg-red-50 text-center border border-red-100">
        <p className="text-red-900 font-bold mb-4">Connection Error</p>
        <button 
          onClick={() => queryClient.invalidateQueries({ queryKey: ['todos'] })}
          className="px-6 py-2 bg-red-600 text-white text-xs font-black uppercase tracking-widest rounded-lg hover:bg-red-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!todos || todos.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center">
        <h3 className="text-xl font-bold text-slate-900 mb-2">No tasks</h3>
        <p className="text-slate-500 font-medium">All clear! Enjoy your day.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <ul className="space-y-3">
        {todos.map((todo) => (
          <li key={todo._id} className="group bg-white p-5 rounded-xl border border-slate-200 hover:border-slate-300 transition-all flex items-start gap-4 shadow-sm">
            <div className="flex flex-col items-center gap-2 pt-1 min-w-[80px]">
              <button 
                onClick={() => handleStatusToggle(todo)}
                className="focus:outline-none"
                disabled={updateMutation.isPending && updateMutation.variables?.id === todo._id}
              >
                <StatusIcon 
                  status={todo.status} 
                  isPending={updateMutation.isPending && updateMutation.variables?.id === todo._id}
                />
              </button>
              <span className={`text-[10px] font-black uppercase tracking-wider ${
                todo.status === 'Completed' ? 'text-emerald-500' : 
                todo.status === 'In-Progress' ? 'text-indigo-500' : 'text-slate-400'
              }`}>
                {todo.status}
              </span>
            </div>
            
            <div className="flex-1 min-w-0 pt-0.5">
              <h3 className={`text-lg font-bold transition-all ${
                todo.status === 'Completed' ? 'text-slate-300 line-through decoration-slate-200' : 'text-slate-900'
              }`}>
                {todo.title}
              </h3>
              
              {todo.description && (
                <p className={`text-base mt-2 font-medium leading-relaxed transition-all ${
                  todo.status === 'Completed' ? 'text-slate-200 line-through' : 'text-slate-500'
                }`}>
                  {todo.description}
                </p>
              )}
            </div>

            <div className="flex gap-1 shrink-0 lg:opacity-0 group-hover:opacity-100 transition-all">
              <button
                onClick={() => setCurrentTodo(todo)}
                className="p-2 text-slate-300 hover:text-indigo-600 rounded-lg"
                title="Edit"
              >
                <Pencil size={18} />
              </button>
              <button
                onClick={() => handleDelete(todo._id)}
                className="p-2 text-slate-300 hover:text-red-600 rounded-lg"
                title="Delete"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </li>
        ))}
      </ul>

      {pagination.totalPages > 1 && (
        <div className="mt-8 px-6 py-4 flex items-center justify-between border-t border-slate-100">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            {pagination.currentPage} / {pagination.totalPages}
          </span>
          <div className="flex gap-6">
            <button
              onClick={() => setPagination(prev => ({ ...prev, currentPage: prev.currentPage - 1 }))}
              disabled={pagination.currentPage === 1}
              className="text-xs font-bold text-slate-400 hover:text-indigo-600 disabled:opacity-20 uppercase tracking-widest transition-colors"
            >
              Prev
            </button>
            <button
              onClick={() => setPagination(prev => ({ ...prev, currentPage: prev.currentPage + 1 }))}
              disabled={pagination.currentPage === pagination.totalPages}
              className="text-xs font-bold text-slate-400 hover:text-indigo-600 disabled:opacity-20 uppercase tracking-widest transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TodoList;
