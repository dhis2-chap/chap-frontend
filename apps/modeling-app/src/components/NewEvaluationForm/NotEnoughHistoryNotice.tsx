import i18n from '@dhis2/d2-i18n';
import { NoticeBox } from '@dhis2/ui';
import { LearnLink } from '@/components/Learn';
import type { BacktestParameters } from './hooks/backtestParameters';

type Props = Pick<BacktestParameters, 'nPeriods' | 'nSplits' | 'stride'> & {
    periodCount: number;
    requiredPeriodCount: number;
};

export const NotEnoughHistoryNotice = ({ periodCount, requiredPeriodCount, nPeriods, nSplits, stride }: Props) => (
    <NoticeBox error title={i18n.t('Not enough history')}>
        {i18n.t('This data has {{periodCount}} periods. Number of splits ({{nSplits}}), Step between splits ({{stride}}) and Forecast periods ({{nPeriods}}) need at least {{requiredPeriodCount}} periods.', {
            periodCount, requiredPeriodCount, nSplits, stride, nPeriods,
        })}
        {' '}
        <LearnLink article="datasets" section="datasets/history" />
    </NoticeBox>
);
