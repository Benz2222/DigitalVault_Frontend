import { useState } from 'react'
import { Download, FileText, ShieldAlert, ShieldCheck } from 'lucide-react'
import * as legalApi from '../../callapi/legalApi'
import { translateApiError } from '../../utils/apiErrors'
import { formatDateTime, formatFileSize } from '../../utils/formatters'
import { documentTypeLabel } from '../../utils/handoverStatus'
import { saveBlob } from '../../utils/saveBlob'
import Alert from '../common/Alert'

/** Kết quả kiểm tra chữ ký số của một giấy tờ (VerifySignatureResultDto). */
function SignatureResult({ result }) {
  const Icon = result.valid ? ShieldCheck : ShieldAlert
  return (
    <div className={`lg-sig ${result.valid ? 'is-valid' : 'is-invalid'}`} role="status">
      <Icon size={16} aria-hidden="true" />
      <div>
        <strong>{result.valid ? 'Chữ ký hợp lệ' : 'Chữ ký không hợp lệ'}</strong>
        <div className="fs-14">
          {result.signer && <>Người ký: {result.signer} · </>}
          {result.algorithm && <>{result.algorithm} · </>}
          {result.provider && <>{result.provider} · </>}
          Kiểm tra lúc {formatDateTime(result.verifiedAt)}
        </div>
      </div>
    </div>
  )
}

/** Giấy tờ người thi hành đã nộp: tải về và kiểm tra chữ ký số (POST …/verify-signature). */
export default function LegalDocumentsPanel({ caseId, documents }) {
  const [busyId, setBusyId] = useState(null)
  const [results, setResults] = useState({})
  const [error, setError] = useState('')

  const download = async (doc) => {
    setBusyId(`d${doc.documentId}`)
    setError('')
    try {
      saveBlob(await legalApi.downloadCaseDocument(caseId, doc.documentId), doc.fileName)
    } catch (err) {
      setError(translateApiError(err))
    } finally {
      setBusyId(null)
    }
  }

  const verify = async (doc) => {
    setBusyId(`v${doc.documentId}`)
    setError('')
    try {
      const result = await legalApi.verifyDocumentSignature(caseId, doc.documentId)
      setResults((r) => ({ ...r, [doc.documentId]: result }))
    } catch (err) {
      setError(translateApiError(err))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section className="av-panel" aria-labelledby="lg-docs-title">
      <h2 id="lg-docs-title" className="ex-panel-title">Giấy tờ đã nộp</h2>
      {error && <Alert>{error}</Alert>}
      {documents.length === 0 ? (
        <p className="av-muted mb-0">Người thi hành chưa nộp giấy tờ nào.</p>
      ) : (
        <ul className="list-unstyled mb-0 d-flex flex-column gap-3">
          {documents.map((d) => (
            <li key={d.documentId} className="ex-asset" aria-label={d.fileName}>
              <div className="ex-asset-head align-items-start">
                <div className="d-flex gap-2" style={{ minWidth: 0 }}>
                  <FileText size={18} aria-hidden="true" className="flex-shrink-0 mt-1" />
                  <div style={{ minWidth: 0 }}>
                    <div className="fw-semibold text-break">{d.fileName}</div>
                    <div className="av-muted fs-14">
                      {documentTypeLabel(d.documentType)} · Vòng {d.reviewRound} · {formatFileSize(d.sizeBytes)} · {formatDateTime(d.createdAt)}
                    </div>
                  </div>
                </div>
                <div className="d-flex gap-2 flex-wrap">
                  <button
                    type="button"
                    className="av-ghost-btn is-sm"
                    onClick={() => verify(d)}
                    disabled={busyId === `v${d.documentId}`}
                    aria-label={`Kiểm tra chữ ký ${d.fileName}`}
                  >
                    <ShieldCheck size={14} aria-hidden="true" /> {busyId === `v${d.documentId}` ? 'Đang kiểm tra...' : 'Kiểm tra chữ ký'}
                  </button>
                  <button
                    type="button"
                    className="av-ghost-btn is-sm"
                    onClick={() => download(d)}
                    disabled={busyId === `d${d.documentId}`}
                    aria-label={`Tải ${d.fileName}`}
                  >
                    <Download size={14} aria-hidden="true" /> Tải về
                  </button>
                </div>
              </div>
              {results[d.documentId] && <SignatureResult result={results[d.documentId]} />}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
