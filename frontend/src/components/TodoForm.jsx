import React from 'react';
import { PlusCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { createTodo, updateTodo } from '../services/api';

const validationSchema = Yup.object({
  title: Yup.string().required('Title is required').trim(),
  description: Yup.string().trim()
});

const TodoForm = ({ currentTodo, setCurrentTodo }) => {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: createTodo,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => updateTodo(id, data),
  });

  const formik = useFormik({
    initialValues: {
      title: currentTodo?.title || '',
      description: currentTodo?.description || ''
    },
    enableReinitialize: true,
    validationSchema,
    onSubmit: async (values) => {
      try {
        if (currentTodo) {
          await updateMutation.mutateAsync({ id: currentTodo._id, data: values });
          toast.success('Todo updated successfully');
          setCurrentTodo(null);
        } else {
          await createMutation.mutateAsync(values);
          toast.success('Todo created successfully');
        }
        queryClient.invalidateQueries({ queryKey: ['todos'] });
        formik.resetForm();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Operation failed');
      }
    }
  });

  const handleCancel = () => {
    setCurrentTodo(null);
    formik.resetForm();
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
      <form onSubmit={formik.handleSubmit} className="flex flex-col gap-3">
        <input
          type="text"
          id="title"
          {...formik.getFieldProps('title')}
          className={`w-full px-4 py-3 bg-slate-50 border border-transparent rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all placeholder:text-slate-400 font-semibold text-lg text-slate-900 ${
            formik.touched.title && formik.errors.title ? 'border-red-200 bg-red-50 focus:border-red-500 focus:ring-red-500/10' : ''
          }`}
          placeholder="What needs to be done?"
          disabled={isSubmitting}
        />
        {formik.touched.title && formik.errors.title && (
          <div className="text-red-500 text-xs font-bold ml-2">{formik.errors.title}</div>
        )}
        
        {(formik.values.title.length > 0 || currentTodo) && (
          <div className="flex flex-col gap-3 pt-2">
            <textarea
              id="description"
              {...formik.getFieldProps('description')}
              rows="2"
              className="w-full px-4 py-3 bg-slate-50 border border-transparent rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all resize-none placeholder:text-slate-400 text-base text-slate-600 leading-relaxed"
              placeholder="Add some details (optional)..."
              disabled={isSubmitting}
            />
            
            <div className="flex gap-2 justify-end items-center">
              {currentTodo && (
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={isSubmitting}
                  className="px-4 py-2 text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={isSubmitting || !formik.values.title.trim() || !formik.isValid}
                className="flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 rounded-lg transition-all disabled:opacity-50 disabled:active:scale-100"
              >
                {isSubmitting ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                ) : (
                  <PlusCircle size={18} />
                )}
                {currentTodo ? 'Update Task' : 'Add Task'}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default TodoForm;
