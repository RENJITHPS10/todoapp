import React, { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { useQuery } from '@tanstack/react-query';
import { fetchTodos } from './services/api';
import TodoForm from './components/TodoForm';
import TodoList from './components/TodoList';

function App() {
  const [currentTodo, setCurrentTodo] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    limit: 5
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ['todos', pagination.currentPage, pagination.limit],
    queryFn: () => fetchTodos(pagination.currentPage, pagination.limit)
  });

  const todos = data?.todos || [];

  
  const combinedPagination = {
    ...pagination,
    totalPages: data?.totalPages || 1,
    totalTodos: data?.totalTodos || 0
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center pt-20 pb-20 px-4 font-sans antialiased text-slate-900">
      <Toaster 
        position="bottom-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#ffffff',
            color: '#0f172a',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: '600',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
          },
        }}
      />
      
      <div className="w-full max-w-xl">
        <header className="mb-12 text-left">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Tasks</h1>
          <p className="text-slate-500 font-medium mt-1">Manage your daily priorities efficiently.</p>
        </header>

        <main className="space-y-10">
          <TodoForm 
            currentTodo={currentTodo} 
            setCurrentTodo={setCurrentTodo} 
          />
          
          <TodoList 
            todos={todos} 
            loading={isLoading} 
            isError={isError}
            setCurrentTodo={setCurrentTodo}
            pagination={combinedPagination}
            setPagination={setPagination}
          />
        </main>
        
    
      </div>
    </div>
  );
}

export default App;
