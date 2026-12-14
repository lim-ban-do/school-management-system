'use client';
import Swal from 'sweetalert2';

const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 2600,
  timerProgressBar: true,
  customClass: {
    popup: 'rounded-xl shadow-lg text-xs font-semibold',
  },
});

export function showToast(
  title: string,
  icon: 'success' | 'error' | 'warning' | 'info' = 'success'
) {
  return Toast.fire({
    icon,
    title,
  });
}

export function showSuccess(title: string, text?: string) {
  return Swal.fire({
    icon: 'success',
    title,
    text,
    confirmButtonColor: '#0284c7',
    confirmButtonText: 'OK',
  });
}

export function showError(title: string, text?: string) {
  return Swal.fire({
    icon: 'error',
    title,
    text,
    confirmButtonColor: '#0284c7',
    confirmButtonText: 'OK',
  });
}

export function showInfo(title: string, text?: string) {
  return Swal.fire({
    icon: 'info',
    title,
    text,
    confirmButtonColor: '#0284c7',
    confirmButtonText: 'Got it',
  });
}

export async function confirmAction({
  title,
  text,
  confirmText = 'Confirm',
  confirmColor = '#dc2626',
}: {
  title: string;
  text: string;
  confirmText?: string;
  confirmColor?: string;
}): Promise<boolean> {
  const result = await Swal.fire({
    icon: 'warning',
    title,
    text,
    showCancelButton: true,
    confirmButtonColor: confirmColor,
    cancelButtonColor: '#64748b',
    confirmButtonText: confirmText,
    cancelButtonText: 'Cancel',
    reverseButtons: true,
  });
  return result.isConfirmed;
}
