// dsh-draft-session-keeper / client half.
//
// DSH hides a blank (unsent) session from the workspace list once it is no
// longer the current selection. This plugin watches blank sessions through
// the public conversation-input facade and keeps the ones with a non-empty
// draft listed under the sidebar's New session button, so switching sessions
// no longer makes them disappear. Nothing here sends a prompt or changes the
// session log.

window.__ModuleLoader__.load({
  id: 'dsh-draft-session-keeper',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'draft-session-keeper'
    const SOURCE = 'draftSessionKeeper'

    const EN = {
      'draft.label': 'Unsent drafts',
      'draft.rowLabel': 'Draft session: {preview}',
      'draft.attachOnly': '{count} attachments, no text',
      'draft.new': 'New draft session',
      'draft.newTitle': 'Open another blank session. The current unsent draft stays listed below.',
      'draft.newBlocked': 'The current session is already an empty draft. Type in the composer to start it.',
      'draft.createFailed': 'Could not create a draft session. Please try again.',
      'draft.delete': 'Delete draft',
      'draft.deleteLabel': 'Delete draft: {preview}',
      'draft.confirmDelete': 'Confirm delete',
      'draft.deleteFailed': 'Could not delete the draft. Please try again.',
    }
    const ZH = {
      'draft.label': '草稿会话',
      'draft.rowLabel': '草稿会话：{preview}',
      'draft.attachOnly': '{count} 个附件，未输入文字',
      'draft.new': '新建草稿会话',
      'draft.newTitle': '再开一个独立的空白会话；当前未发送的草稿仍保留在草稿会话列表中。',
      'draft.newBlocked': '当前已经是空白草稿会话，直接在输入框输入即可。',
      'draft.createFailed': '无法新建草稿会话，请稍后重试。',
      'draft.delete': '删除草稿',
      'draft.deleteLabel': '删除草稿：{preview}',
      'draft.confirmDelete': '确认删除',
      'draft.deleteFailed': '无法删除草稿，请稍后重试。',
    }

    const identity = snapshot => snapshot

    function sameRows(a, b) {
      if (a.length !== b.length) return false
      for (let i = 0; i < a.length; i += 1) {
        const x = a[i]
        const y = b[i]
        if (x.id !== y.id || x.preview !== y.preview || x.attachments !== y.attachments || x.workspace !== y.workspace) {
          return false
        }
      }
      return true
    }

    function createRowsSource() {
      let value = []
      const listeners = new Set()
      return {
        getSnapshot: () => value,
        subscribe: (listener) => {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        set: (next) => {
          if (sameRows(value, next)) return
          value = next
          for (const listener of [...listeners]) listener()
        },
      }
    }

    function createValueSource(initial) {
      let value = initial
      const listeners = new Set()
      return {
        getSnapshot: () => value,
        subscribe: (listener) => {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        set: (next) => {
          if (Object.is(value, next)) return
          value = next
          for (const listener of [...listeners]) listener()
        },
      }
    }

    const STYLES = [
      '.dsk-wrap{display:flex;flex-direction:column;gap:2px;flex:1 1 auto;min-width:0;}',
      '.dsk-new{display:flex;align-items:center;gap:6px;width:100%;height:30px;padding:0 8px;box-sizing:border-box;border:none;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;line-height:18px;text-align:left;cursor:pointer;min-width:0;}',
      '.dsk-new:hover:not(:disabled){background-color:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);}',
      '.dsk-new:disabled{opacity:0.5;cursor:default;}',
      '.dsk-new:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px;}',
      '.dsk-plus{flex:none;font-size:14px;line-height:1;}',
      '.dsk-error{padding:0 8px 2px;font-size:12px;line-height:18px;color:var(--dsw-alias-state-error-primary);}',
      '.dsk-list{display:flex;flex-direction:column;gap:2px;min-width:0;margin-top:2px;max-height:min(228px,34vh);overflow-y:auto;overscroll-behavior:contain;}',
      '.dsk-head{padding:2px 8px 0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);}',
      '.dsk-item{display:flex;align-items:center;gap:2px;min-width:0;}',
      '.dsk-row{display:flex;align-items:center;gap:8px;flex:1 1 auto;min-width:0;height:32px;padding:0 8px;box-sizing:border-box;border:none;border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:20px;text-align:left;cursor:pointer;}',
      '.dsk-row:hover{background-color:var(--dsw-alias-bg-layer-2);}',
      '.dsk-row:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px;}',
      '.dsk-dot{flex:none;width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-brand-primary);}',
      '.dsk-preview{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-secondary);}',
      '.dsk-workspace{flex:none;max-width:38%;padding:0 4px;border-radius:4px;background-color:var(--dsw-alias-bg-layer-2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;line-height:17px;color:var(--dsw-alias-label-secondary);}',
      '.dsk-delete{flex:none;display:inline-flex;align-items:center;justify-content:center;height:28px;min-width:28px;padding:0 6px;box-sizing:border-box;border:none;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:16px;cursor:pointer;white-space:nowrap;}',
      '.dsk-delete:hover{background-color:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-state-error-primary);}',
      '.dsk-delete:focus-visible{outline:2px solid var(--dsw-alias-state-error-primary);outline-offset:-2px;}',
      '.dsk-delete-confirm{color:var(--dsw-alias-state-error-primary);}',
      '.dsk-icon{display:block;}',
    ].join('')

    function DraftSessionRows(props) {
      const { wide, children, useDraftSessions, useNewDraftBlocked, openDraftSession, createDraftSession, deleteDraftSession, t } = props
      const items = useDraftSessions(identity)
      const newDraftBlocked = useNewDraftBlocked(identity)
      const [busy, setBusy] = React.useState(false)
      const [failure, setFailure] = React.useState(null)
      const [confirming, setConfirming] = React.useState(null)
      React.useEffect(() => {
        if (failure === null) return undefined
        const timer = window.setTimeout(() => { setFailure(null) }, 5000)
        return () => { window.clearTimeout(timer) }
      }, [failure])
      if (!wide) return children
      const workspaceSet = new Set()
      for (const item of items) {
        if (item.workspace !== '') workspaceSet.add(item.workspace)
      }
      const showWorkspaces = workspaceSet.size > 1
      const create = () => {
        if (busy || newDraftBlocked) return
        setBusy(true)
        setFailure(null)
        setConfirming(null)
        Promise.resolve()
          .then(() => createDraftSession())
          .catch((error) => {
            console.warn('[draft-session-keeper] could not create a draft session', error)
            setFailure('create')
          })
          .finally(() => { setBusy(false) })
      }
      const remove = (id) => {
        try {
          deleteDraftSession(id)
          setConfirming(null)
          setFailure(null)
        } catch (error) {
          console.warn('[draft-session-keeper] could not delete a draft', error)
          setConfirming(null)
          setFailure('delete')
        }
      }
      const createDisabled = busy || newDraftBlocked
      return h('div', { className: 'dsk-wrap' },
        h('style', null, STYLES),
        children,
        h('button', {
          type: 'button',
          className: 'dsk-new',
          disabled: createDisabled,
          title: newDraftBlocked ? t('draft.newBlocked') : t('draft.newTitle'),
          onClick: create,
        },
          h('span', { className: 'dsk-plus', 'aria-hidden': true }, '+'),
          t('draft.new'),
        ),
        failure === null ? null : h('div', { className: 'dsk-error', role: 'alert' },
          t(failure === 'create' ? 'draft.createFailed' : 'draft.deleteFailed')),
        items.length === 0 ? null : h('div', {
          className: 'dsk-list',
          role: 'group',
          'aria-label': t('draft.label'),
        },
          h('div', { className: 'dsk-head' }, t('draft.label') + ' (' + items.length + ')'),
          items.map((item) => {
            const text = item.preview !== '' ? item.preview : t('draft.attachOnly', { count: item.attachments })
            const confirmingThis = confirming === item.id
            const rowLabel = showWorkspaces && item.workspace !== '' ? text + ' · ' + item.workspace : text
            return h('div', { key: item.id, className: 'dsk-item' },
              h('button', {
                type: 'button',
                className: 'dsk-row',
                title: rowLabel,
                'aria-label': t('draft.rowLabel', { preview: rowLabel }),
                onClick: () => {
                  setConfirming(null)
                  openDraftSession(item.id)
                },
              },
                h('span', { className: 'dsk-dot', 'aria-hidden': true }),
                h('span', { className: 'dsk-preview' }, text),
                showWorkspaces && item.workspace !== ''
                  ? h('span', { className: 'dsk-workspace' }, item.workspace)
                  : null,
              ),
              h('button', {
                type: 'button',
                className: confirmingThis ? 'dsk-delete dsk-delete-confirm' : 'dsk-delete',
                title: confirmingThis ? t('draft.confirmDelete') : t('draft.delete'),
                'aria-label': confirmingThis ? t('draft.confirmDelete') : t('draft.deleteLabel', { preview: text }),
                onClick: () => {
                  if (confirmingThis) remove(item.id)
                  else {
                    setConfirming(item.id)
                    setFailure(null)
                  }
                },
                onBlur: () => {
                  setConfirming(current => current === item.id ? null : current)
                },
              }, confirmingThis
                ? t('draft.confirmDelete')
                : h('svg', {
                  className: 'dsk-icon',
                  width: 12,
                  height: 12,
                  viewBox: '0 0 12 12',
                  fill: 'none',
                  'aria-hidden': true,
                }, h('path', {
                  d: 'M2.5 3.5h7M4.5 3.5V2.5h3v1M3.5 3.5l.4 6h4.2l.4-6M5 5.5v2.5M7 5.5v2.5',
                  stroke: 'currentColor',
                  'stroke-width': 1.2,
                  'stroke-linecap': 'round',
                  'stroke-linejoin': 'round',
                })),
              ),
            )
          }),
        ),
      )
    }

    return {
      inject: ['slots', 'sessions', 'workspaces', 'conversation', 'uiWorkspace', 'locale'],
      apply(ctx) {
        const { slots, sessions, workspaces, conversation, uiWorkspace, locale } = ctx

        ctx.effect(() => locale.register(NS, 'zh', ZH), 'draft-session-keeper: zh dictionary')
        ctx.effect(() => locale.register(NS, 'zh-CN', ZH), 'draft-session-keeper: zh-CN dictionary')
        ctx.effect(() => locale.register(NS, 'en', EN), 'draft-session-keeper: en dictionary')

        const rows = createRowsSource()
        const newDraftBlocked = createValueSource(false)
        const entries = new Map()
        let queued = false
        let disposed = false

        function mainSessionId(list) {
          for (const id of list.ids) {
            const summary = list.byId[id]
            if (summary !== undefined && (summary.retainedBy?.mainView ?? 0) > 0) return id
          }
          return undefined
        }

        function resolveTargetWorkspaceId(explicit) {
          if (explicit !== undefined) return explicit
          const ws = workspaces.list.getSnapshot()
          const list = sessions.list.getSnapshot()
          const current = mainSessionId(list)
          if (current !== undefined) {
            const owner = ws.items.find(item => item.sessionIds.includes(current))
            if (owner !== undefined) return owner.workspaceId
          }
          let best
          let bestTime = Number.NEGATIVE_INFINITY
          for (const item of ws.items) {
            let latest = Number.NEGATIVE_INFINITY
            for (const id of item.sessionIds) {
              const summary = list.byId[id]
              if (summary !== undefined) latest = Math.max(latest, summary.updatedAt)
            }
            if (latest === Number.NEGATIVE_INFINITY) latest = Date.parse(item.createdAt)
            if (best === undefined || latest > bestTime) {
              best = item
              bestTime = latest
            }
          }
          return best?.workspaceId
        }

        // The blank session the built-in New Session flow would reuse first for this workspace and preset.
        function findReusableBlank(workspaceId, agentPreset) {
          const ws = workspaces.list.getSnapshot()
          const list = sessions.list.getSnapshot()
          const workspace = ws.items.find(item => item.workspaceId === workspaceId)
          if (workspace === undefined) return undefined
          const archived = new Set(ws.archivedSessionIds ?? [])
          for (const id of list.ids) {
            const summary = list.byId[id]
            if (summary === undefined || summary.blank !== true || summary.cwd !== workspace.path) continue
            if (!workspace.sessionIds.includes(id) || archived.has(id)) continue
            const listed = summary.projectionValues?.agentPreset
            if (agentPreset !== undefined && typeof listed === 'string' && listed !== agentPreset) continue
            return id
          }
          return undefined
        }

        function hasDraftContent(id) {
          const content = contentOf(id)
          if (content !== undefined) return content.text !== '' || content.attachments > 0
          try {
            if (typeof localStorage === 'undefined') return false
            const raw = localStorage.getItem('dsh.conversation.' + id)
            if (raw === null) return false
            const parsed = JSON.parse(raw)
            const draft = parsed === null || typeof parsed !== 'object' ? undefined : parsed.draft
            const text = typeof draft === 'string'
              ? draft
              : draft !== null && typeof draft === 'object' && typeof draft.text === 'string' ? draft.text : ''
            return text.trim() !== ''
          } catch (_error) {
            return false
          }
        }

        // Initial-content options belong to the built-in draft preparation path, so those calls are never intercepted.
        function wantsDraftInitialization(options) {
          if (options === undefined) return false
          if (options.prompt !== undefined) return true
          if (options.whenDraftExists !== undefined) return options.whenDraftExists === 'replace'
          return options.clearPreviousDraft === true
        }

        async function createDraftSession() {
          const list = sessions.list.getSnapshot()
          const current = mainSessionId(list)
          if (current !== undefined) {
            const summary = list.byId[current]
            const content = contentOf(current)
            // An already empty blank is the draft session to type into; do not mint a duplicate for it.
            if (summary?.blank === true && content !== undefined && content.text === '' && content.attachments === 0) {
              return current
            }
          }
          const workspaceId = resolveTargetWorkspaceId(undefined)
          const currentSummary = current === undefined ? undefined : list.byId[current]
          const recordedPreset = currentSummary?.blank === true ? currentSummary.projectionValues?.agentPreset : undefined
          const agentPreset = typeof recordedPreset === 'string' ? recordedPreset : undefined
          const id = await sessions.create({
            ...(workspaceId === undefined ? {} : { workspaceId }),
            ...(agentPreset === undefined ? {} : { agentPreset }),
          })
          uiWorkspace.openSession(id)
          return id
        }

        function contentOf(id) {
          const entry = entries.get(id)
          if (entry === undefined) return undefined
          const state = entry.input.state.getSnapshot()
          const raw = typeof state.draft === 'string' ? state.draft : ''
          const text = raw.replace(/\s+/gu, ' ').trim()
          const attachments = Array.isArray(state.attachmentIds) ? state.attachmentIds.length : 0
          return { text, attachments }
        }

        function publish() {
          if (disposed) return
          const list = sessions.list.getSnapshot()
          const ws = workspaces.list.getSnapshot()
          const next = []
          for (const id of list.ids) {
            const summary = list.byId[id]
            if (summary === undefined || summary.blank !== true || summary.origin === 'subagent') continue
            if ((summary.retainedBy?.mainView ?? 0) > 0) continue
            const content = contentOf(id)
            if (content === undefined) continue
            if (content.text === '' && content.attachments === 0) continue
            const owner = ws.items.find(item => item.sessionIds.includes(id))
            next.push({
              id,
              preview: content.text,
              attachments: content.attachments,
              workspace: owner?.title ?? '',
            })
          }
          rows.set(next)
          const current = mainSessionId(list)
          let blocked = false
          if (current !== undefined) {
            const summary = list.byId[current]
            const content = contentOf(current)
            if (summary?.blank === true && content !== undefined && content.text === '' && content.attachments === 0) {
              blocked = true
            }
          }
          newDraftBlocked.set(blocked)
        }

        function clearPersistedDraft(id) {
          try {
            if (typeof localStorage === 'undefined') return
            const key = 'dsh.conversation.' + id
            const raw = localStorage.getItem(key)
            if (raw === null) return
            const parsed = JSON.parse(raw)
            if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return
            localStorage.setItem(key, JSON.stringify({ ...parsed, draft: { text: '', references: [] } }))
          } catch (error) {
            console.warn('[draft-session-keeper] could not clear the saved draft', id, error)
          }
        }

        function deleteDraftSession(id) {
          const entry = entries.get(id)
          if (entry === undefined) throw new Error('draft session is not tracked')
          const state = entry.input.state.getSnapshot()
          const attachments = Array.isArray(state.attachmentIds) ? [...state.attachmentIds] : []
          for (const attachmentId of attachments) {
            let removed = false
            try { removed = entry.input.removeAttachment(attachmentId) } catch (_error) { removed = false }
            if (removed && typeof conversation.releaseDraftAttachment === 'function') {
              try { conversation.releaseDraftAttachment(attachmentId) } catch (_error) { /* already released */ }
            }
          }
          entry.input.setDraft('')
          clearPersistedDraft(id)
          publish()
        }

        function releaseEntry(entry) {
          try { entry.unsubscribe() } catch (_error) { /* already disposed */ }
          try { entry.ref.release() } catch (_error) { /* already released */ }
        }

        function reconcile() {
          if (disposed) return
          const list = sessions.list.getSnapshot()
          const ws = workspaces.list.getSnapshot()
          const archived = new Set(ws.archivedSessionIds ?? [])
          const wanted = new Set()
          for (const id of list.ids) {
            const summary = list.byId[id]
            if (summary === undefined || summary.origin === 'subagent') continue
            if (summary.blank !== true || archived.has(id)) continue
            wanted.add(id)
          }
          for (const [id, entry] of [...entries]) {
            if (wanted.has(id)) continue
            entries.delete(id)
            releaseEntry(entry)
          }
          for (const id of wanted) {
            if (entries.has(id)) continue
            let ref
            try {
              ref = sessions.retain(id, { source: SOURCE, connection: false })
              const input = conversation.input.for(ref.binding.ctx)
              const unsubscribe = input.state.subscribe(publish)
              entries.set(id, { ref, input, unsubscribe })
            } catch (error) {
              if (ref !== undefined) {
                try { ref.release() } catch (_error) { /* already released */ }
              }
              console.warn('[draft-session-keeper] could not watch draft session', id, error)
            }
          }
          publish()
        }

        function scheduleReconcile() {
          if (queued || disposed) return
          queued = true
          queueMicrotask(() => {
            queued = false
            reconcile()
          })
        }

        ctx.effect(() => {
          const stopSessions = sessions.list.subscribe(scheduleReconcile)
          const stopWorkspaces = workspaces.list.subscribe(scheduleReconcile)
          reconcile()
          return () => {
            disposed = true
            stopSessions()
            stopWorkspaces()
            for (const [, entry] of entries) releaseEntry(entry)
            entries.clear()
            rows.set([])
            newDraftBlocked.set(false)
          }
        }, 'draft-session-keeper: watch draft sessions')

        // Built-in New Session (top button, workspace "+", Ctrl+N) reuses the first blank
        // session in the workspace. When that blank still holds an unsent draft, mint a
        // fresh blank session in the same workspace instead, leaving the draft intact.
        const rawUiWorkspace = uiWorkspace[Symbol.for('cordis.original')] ?? uiWorkspace
        let baseStartSession = rawUiWorkspace.startSession
        while (typeof baseStartSession === 'function' && baseStartSession.__draftSessionKeeperPatched === true) {
          baseStartSession = baseStartSession.__draftSessionKeeperOriginal
        }
        if (typeof baseStartSession === 'function') {
          const patchedStartSession = function startSession(workspaceId, options) {
            try {
              const target = resolveTargetWorkspaceId(workspaceId)
              if (target !== undefined && !wantsDraftInitialization(options)) {
                const candidate = findReusableBlank(target, options?.agentPreset)
                if (candidate !== undefined && hasDraftContent(candidate)) {
                  const opening = sessions.create({
                    workspaceId: target,
                    ...(typeof options?.agentPreset === 'string' ? { agentPreset: options.agentPreset } : {}),
                  }).then((id) => {
                    uiWorkspace.openSession(id)
                    return id
                  })
                  opening.catch((reason) => {
                    console.warn('[draft-session-keeper] could not open a fresh draft session:', reason)
                  })
                  return
                }
              }
            } catch (error) {
              console.warn('[draft-session-keeper] falling back to the built-in new session flow:', error)
            }
            return baseStartSession.call(this, workspaceId, options)
          }
          patchedStartSession.__draftSessionKeeperPatched = true
          patchedStartSession.__draftSessionKeeperOriginal = baseStartSession
          rawUiWorkspace.startSession = patchedStartSession
          ctx.effect(() => () => {
            if (rawUiWorkspace.startSession === patchedStartSession) rawUiWorkspace.startSession = baseStartSession
          }, 'draft-session-keeper: new session without reusing a draft')
        }

        slots.inject('sidebar.session.action', () => slots.register({
          name: 'sidebar.session.action',
          id: 'draft-session-keeper',
          order: 100,
          locale: NS,
          inject: () => ({
            hooks: { draftSessions: rows, newDraftBlocked },
            openDraftSession: (id) => { uiWorkspace.openSession(id) },
            createDraftSession,
            deleteDraftSession,
          }),
        }, DraftSessionRows))
      },
    }
  },
})
