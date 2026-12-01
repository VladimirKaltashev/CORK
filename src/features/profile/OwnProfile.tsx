import { Link } from 'react-router-dom'
import type { LocalProfile } from '@/entities/profile'
import { ROUTES } from '@/shared/constants/routes'
import type { ExpertProgress } from '@/shared/lib/expert'
import { ClownIcon, CrownIcon } from '@/shared/ui'
import { ProfileAvatar, ProfileBio, ProfileContactChips, ProfileIcon, ProfileJoined } from './ProfileIdentity'

interface Props {
  profile: LocalProfile
  crowns: number
  clowns: number
  rank: ExpertProgress | null
}

const reactionCount = new Intl.PluralRules('ru')
const reactionForms: Partial<Record<Intl.LDMLPluralRule, string>> = { one: 'реакция', few: 'реакции', many: 'реакций' }

export function OwnProfile({ profile, crowns, clowns, rank }: Props) {
  const remaining = rank?.remainingToNext ?? 0
  const reactionWord = reactionForms[reactionCount.select(remaining)] ?? 'реакций'
  return (
    <div className="personal-profile">
      <p className="personal-profile__page-label">Мой профиль</p>

      <section className="personal-profile__panel personal-profile__hero" aria-labelledby="my-profile-name">
        <div className="personal-profile__identity">
          <ProfileAvatar name={profile.name} avatar={profile.avatar} />
          <div>
            <h1 className="personal-profile__name" id="my-profile-name">{profile.name}</h1>
            <ProfileJoined registeredAt={profile.registeredAt} />
          </div>
          <Link to={ROUTES.EDIT_MY_PROFILE} className="personal-profile__action personal-profile__primary">
            <ProfileIcon name="edit" /> Редактировать профиль
          </Link>
        </div>
        <div className="personal-profile__about">
          <h2>О себе</h2>
          <ProfileBio bio={profile.bio} />
          <ProfileContactChips contacts={profile.contacts} />
        </div>
      </section>

      <div className="personal-profile__panel personal-profile__stats" data-ranked={!!rank}>
        <section aria-labelledby="my-reputation">
          <h2 id="my-reputation">Репутация</h2>
          <dl className="personal-profile__reactions">
            <div className="personal-profile__crowns">
              <CrownIcon className="personal-profile__reaction-icon" />
              <dt>Короны</dt><dd>{crowns}</dd>
            </div>
            <div className="personal-profile__clowns">
              <ClownIcon className="personal-profile__reaction-icon" />
              <dt>Клоуны</dt><dd>{clowns}</dd>
            </div>
          </dl>
        </section>
        {rank && (
          <section aria-labelledby="my-rank">
            <h2 id="my-rank">CORK Rank</h2>
            <div className="personal-profile__rank-top">
              <p className="personal-profile__rank">{rank.displayTier}</p>
              {rank.nextTier && (
                <p className="personal-profile__rank-progress">До {rank.nextTier} ещё {remaining} {reactionWord}</p>
              )}
            </div>
            <progress className="personal-profile__meter" value={rank.progressCurrent} max={rank.progressTarget}
              aria-label={rank.nextTier ? 'Прогресс до ' + rank.nextTier : 'Достигнут максимальный ранг'} />
            <p className="personal-profile__rank-rules">
              Вес голоса ×{rank.votePower} · {rank.canPropose ? 'Можно предлагать челленджи' : 'Предложения челленджей с Silver'}
            </p>
          </section>
        )}
      </div>

      <Link to={ROUTES.MY_CLAIMS} className="personal-profile__panel personal-profile__claims">
        <ProfileIcon name="claims" /> <span>Мои заявки</span> <ProfileIcon name="right" />
      </Link>

      <details className="personal-profile__data">
        <summary>Данные профиля</summary>
        <p>ID <code>{profile.id}</code></p>
      </details>
    </div>
  )
}
