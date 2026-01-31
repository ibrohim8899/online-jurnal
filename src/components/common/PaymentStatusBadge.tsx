interface Props {
  status: 'paid' | 'unpaid' | 'partial';
}

export function PaymentStatusBadge({ status }: Props) {
  let text = '';
  let className = 'inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ';

  if (status === 'paid') {
    text = 'To\'langan';
    className += 'bg-green-50 text-green-700 border border-green-200';
  } else if (status === 'partial') {
    text = 'Qisman';
    className += 'bg-yellow-50 text-yellow-700 border border-yellow-200';
  } else {
    text = 'To\'lanmagan';
    className += 'bg-red-50 text-red-700 border border-red-200';
  }

  return <span className={className}>{text}</span>;
}
