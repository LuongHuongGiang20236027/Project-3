import React from 'react';
import Modal from './Modal';
import Button from './Button';
import { AlertCircle } from 'lucide-react';

export const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Xác nhận xóa?',
  message = 'Hành động này không thể hoàn tác. Bạn có chắc chắn muốn tiếp tục không?',
  confirmText = 'Xóa vĩnh viễn',
  cancelText = 'Hủy bỏ',
  loading = false,
  variant = 'danger'
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2 text-rose-600">
          <AlertCircle size={22} />
          <span>{title}</span>
        </div>
      }
      maxWidth="max-w-md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            {cancelText}
          </Button>
          <Button variant={variant} onClick={onConfirm} loading={loading}>
            {confirmText}
          </Button>
        </>
      }
    >
      <p className="text-sm text-slate-600 leading-relaxed py-2">
        {message}
      </p>
    </Modal>
  );
};

export default ConfirmDialog;

