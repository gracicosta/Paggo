import { useState } from 'react';
import { LuCheck } from 'react-icons/lu';
import { CUSTOM_ICONS } from '../../data/customCategoryIcons';
import { useT } from '../../i18n';
import { customIconMsg, customMsg } from '../../i18n/messages/categories';
import { txCommonMsg as tc } from '../../i18n/messages/transactions';
import type { CustomCategory } from '../../services/categoriesService';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import styles from './CategoryDialog.module.css';

interface Props {
  /** Editando uma categoria existente (sem ela, é "Nova categoria"). */
  editing?: CustomCategory;
  /** Erro da gravação (plano cheio, nome repetido, API fora) mostrado dentro da janela. */
  error?: string;
  busy?: boolean;
  onSubmit: (name: string, icon: string) => void;
  onClose: () => void;
}

/** Janela "Nova categoria" (nome + ícone). Também edita: mesma janela, valores preenchidos. */
export function CategoryDialog({ editing, error, busy, onSubmit, onClose }: Props) {
  const t = useT();
  const [name, setName] = useState(editing?.name ?? '');
  const [icon, setIcon] = useState(editing?.icon ?? CUSTOM_ICONS[0].id);
  const [tried, setTried] = useState(false);

  const nameError = tried && !name.trim() ? t(customMsg.nameRequired) : '';

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!name.trim()) return;
    onSubmit(name.trim(), icon);
  };

  return (
    <Modal title={t(editing ? customMsg.editTitle : customMsg.newTitle)} onClose={onClose} size="sm">
      <form className={styles.form} onSubmit={submit} noValidate>
        <label className={styles.field}>
          <span className={styles.label}>{t(customMsg.nameLabel)}</span>
          <input
            type="text"
            data-autofocus
            maxLength={40}
            placeholder={t(customMsg.namePlaceholder)}
            value={name}
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? 'custom-name-error' : undefined}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        {nameError && (
          <p className={styles.errorText} role="alert" id="custom-name-error">
            {nameError}
          </p>
        )}

        <div className={styles.label} id="custom-icon-label">
          {t(customMsg.iconLabel)}
        </div>
        <div className={styles.iconGrid} role="radiogroup" aria-labelledby="custom-icon-label">
          {CUSTOM_ICONS.map((opt) => {
            const Icon = opt.icon;
            const on = icon === opt.id;
            const label = opt.id in customIconMsg ? t(customIconMsg[opt.id as keyof typeof customIconMsg]) : opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={label}
                title={label}
                className={`${styles.iconBtn} ${on ? styles.iconBtnOn : ''}`}
                onClick={() => setIcon(opt.id)}
              >
                <Icon size={18} aria-hidden="true" />
              </button>
            );
          })}
        </div>

        {error && (
          <p className={styles.errorText} role="alert">
            {error}
          </p>
        )}

        <div className={styles.actions}>
          <Button variant="ghost" onClick={onClose}>
            {t(tc.cancel)}
          </Button>
          <Button variant="primary" type="submit" disabled={busy}>
            <LuCheck size={17} aria-hidden="true" /> {t(editing ? customMsg.save : customMsg.create)}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
