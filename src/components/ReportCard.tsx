import '../styles/report-card.css';

interface Props {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export function ReportCard({ open, onOpen, onClose }: Props) {
  return (
    <>
      <button type="button" className="report-thumbnail" aria-expanded={open} aria-label={open ? 'Close report card' : 'Open report card'} onClick={open ? onClose : onOpen}>
        <span className="report-thumbnail-inside">
          <span className="report-thumbnail-subject">CYR</span>
          <span className="report-thumbnail-title">Report card</span>
          <span className="report-thumbnail-rule" aria-hidden="true" />
        </span>
      </button>
    </>
  );
}
