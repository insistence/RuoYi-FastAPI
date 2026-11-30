/** Keep the source dialog's confirm/cancel order, including keyboard navigation. */
export function renderDialogFooter(
  _: React.ReactNode,
  { OkBtn, CancelBtn }: { OkBtn: React.FC; CancelBtn: React.FC }
) {
  return (
    <div className="dialog-footer">
      <OkBtn />
      <CancelBtn />
    </div>
  )
}
