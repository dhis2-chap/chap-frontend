import i18n from '@dhis2/d2-i18n';
import {
    AppLink,
    ArticleLink,
    Callout,
    Check,
    Example,
    Figure,
    InTheApp,
    KeyPoints,
    P,
    SubSection,
    Table,
    rich,
} from '../../blocks';
import { LagExplorer } from '../../interactive/LagExplorer/LagExplorer';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'covariate': {
        term: () => i18n.t('Covariate'),
        definition: () => i18n.t('An input variable a model uses next to past cases, typically a climate variable such as rainfall or temperature.'),
        article: 'covariates',
    },
    'lag': {
        term: () => i18n.t('Lag'),
        definition: () => i18n.t('The delay between a change in a covariate, such as rain, and its effect on cases.'),
        article: 'covariates',
    },
    'future-weather-provider': {
        term: () => i18n.t('Future-weather provider'),
        definition: () => i18n.t('The method Chap uses to fill in the weather of the periods being forecast, because it is not known yet.'),
        article: 'covariates',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'covariates/what-they-are': {
        title: () => i18n.t('What covariates are'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('Every <datasets>dataset</datasets> has a target column, the cases the model predicts, and usually other columns. Those other columns are the covariates. Chap Core\'s standard names for them are <b>rainfall</b>, <b>mean_temperature</b> and <b>population</b>, and models find them by these exact names.'),
                        { datasets: children => <ArticleLink to="datasets">{children}</ArticleLink> },
                    )}
                </P>
                <P>
                    {i18n.t('Each column of a dataset comes from a DHIS2 data item. Climate data must therefore be in DHIS2, as a data element or indicator, before a model can use it.')}
                </P>
                <P>
                    {i18n.t('If rainfall or temperature is not in DHIS2 yet, ask your DHIS2 administrator to import it as a data element for the same organisation units and periods as your cases. Then add it as a column when you create the dataset.')}
                </P>
            </>
        ),
    },
    'covariates/required-and-additional': {
        title: () => i18n.t('Required and additional covariates'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('A <models>modeling package</models> (the screens call it a model template) lists the covariates it <b>requires</b>. It cannot run without them. Some packages also let you add your own continuous covariates, for example humidity. You add those when you configure a model, and the result is a configured model with its own covariates.'),
                        { models: children => <ArticleLink to="models">{children}</ArticleLink> },
                    )}
                </P>
                <P>
                    {i18n.t('A configured model can run on a dataset only if the dataset has a column for every covariate it reads, required and additional. Extra columns do no harm. A model simply ignores columns it does not read.')}
                </P>
                <Example>
                    <Table
                        head={[i18n.t('Model'), i18n.t('Reads'), i18n.t('Runs on a dataset with')]}
                        rows={[
                            [i18n.t('Package A, default'), 'rainfall, mean_temperature', i18n.t('Both columns')],
                            [i18n.t('Package A, with humidity'), 'rainfall, mean_temperature, humidity', i18n.t('All three columns')],
                            [i18n.t('A baseline model'), i18n.t('Only past cases'), i18n.t('Any dataset with the target')],
                        ]}
                    />
                    <P>{i18n.t('Made-up example. The second configuration needs a dataset with a humidity column, so it fits fewer datasets.')}</P>
                </Example>
            </>
        ),
    },
    'covariates/lag': {
        title: () => i18n.t('When the effect of a covariate comes later'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Weather rarely acts on cases in the same week or month. For mosquito-borne diseases such as malaria or dengue, rain today can mean more breeding sites, more mosquitoes and then more cases one to three months later. This delay is called the lag. How long it is depends on the disease, on temperature and humidity, and on the place.')}
                </P>
                <Figure caption={i18n.t('Made-up monthly rainfall and cases. Try each lag and find where the rainfall lines up best with the cases.')}>
                    <LagExplorer trueLag={2} />
                </Figure>
                <P>
                    {i18n.t('Two things that both follow the seasons will match at some lag even if one does not cause the other. Only an evaluation shows whether the covariate helps a forecast.')}
                </P>
                <P>
                    {i18n.t('A model has to learn the lag, or be told it. How a model handles lag is part of the modeling package. Some packages have an option for how many periods back to look, which you set when you configure the model.')}
                </P>
                <SubSection title={i18n.t('Future weather in a forecast')}>
                    <P>
                        {rich(
                            i18n.t('When Chap forecasts ahead, the weather of the coming periods is not known yet. A <b>future-weather provider</b> fills it in. The default, Seasonal climatology, uses the usual pattern for that time of year in each location, learned from the data. Values that do not follow the seasons, such as population, keep their last value.'),
                        )}
                    </P>
                    <P>
                        {rich(
                            i18n.t('A backtest does the same, so the model never sees the real weather of the periods it forecasts. The exception is Observed weather, which looks ahead. Its scores are not comparable to how the model will do in practice, and it cannot be used for real forecasts. You choose the provider in the <params>backtest parameters</params>.'),
                            { params: children => <ArticleLink to="backtest-parameters">{children}</ArticleLink> },
                        )}
                    </P>
                    <P>
                        {i18n.t('Evaluations made with Chap Core older than 2.2 ran with the observed weather, so do not compare their scores with newer ones.')}
                    </P>
                    <P>
                        {i18n.t('This is one reason lag matters. A model that uses rain from two months earlier can forecast the next two months from rain that has already been reported, not from an estimate.')}
                    </P>
                </SubSection>
            </>
        ),
    },
    'covariates/choosing': {
        title: () => i18n.t('Choosing covariates'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Start from the disease. What drives it tells you which covariates to look for. Rainfall and temperature matter for diseases spread by mosquitoes, while other diseases may follow other drivers or none you can measure.')}
                </P>
                <P>
                    {rich(
                        i18n.t('Then test, do not assume. A <baselines>baseline model</baselines> uses no covariates at all, only past cases. If a model with climate covariates does not beat the baselines in an evaluation, the covariates are not helping for this data and place.'),
                        { baselines: children => <ArticleLink to="baseline-models">{children}</ArticleLink> },
                    )}
                </P>
                <Callout kind="warning">
                    <P>
                        {rich(
                            i18n.t('More covariates is not automatically better. Each one gives the model more room to fit the noise in the training data. It then fits the past better and forecasts new data worse. This is <overfitting>overfitting</overfitting>. Add covariates one at a time, and keep one only if the evaluation shows it helps.'),
                            { overfitting: children => <ArticleLink to="overfitting-and-data-leakage">{children}</ArticleLink> },
                        )}
                    </P>
                </Callout>
                <P>
                    {rich(
                        i18n.t('A fair test compares the model with and without the covariate in the same evaluation, on the same dataset and backtest parameters. See <comparing>Comparing models</comparing>.'),
                        { comparing: children => <ArticleLink to="comparing-models">{children}</ArticleLink> },
                    )}
                </P>
            </>
        ),
    },
    'covariates/in-the-app': {
        title: () => i18n.t('Covariates in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('You name covariate columns under Data columns on <newdataset>New dataset</newdataset>, where Model support shows which models the columns satisfy. The <models>Models</models> page has a Covariates column. View info on a model shows its Required and Additional covariates, and whether the package allows free additional ones. Add your own covariates under Additional continuous covariates on <newmodel>New model</newmodel>, when the model template allows it.'),
                        {
                            newdataset: children => <AppLink to="/datasets/new">{children}</AppLink>,
                            models: children => <AppLink to="/models">{children}</AppLink>,
                            newmodel: children => <AppLink to="/models/new">{children}</AppLink>,
                        },
                    )}
                </P>
                <P>
                    {i18n.t('If no model fits a dataset, New evaluation says "No compatible model". Usually a column name is missing or misspelled.')}
                </P>
            </InTheApp>
        ),
    },
    'covariates/check-adding-covariates': {
        title: () => i18n.t('Check your understanding of adding covariates'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('You add humidity and wind speed to a model. It now fits the training data much better. What does that tell you?')}
                options={[
                    {
                        label: i18n.t('The forecasts will be better'),
                        explanation: i18n.t('A better fit on the data a model learned from says little about new data. It can be overfitting.'),
                    },
                    {
                        label: i18n.t('Not much yet. Compare both versions in the same evaluation, next to a baseline'),
                        correct: true,
                        explanation: i18n.t('Only forecasts of periods the model has not seen show whether the covariates help.'),
                    },
                    {
                        label: i18n.t('Humidity and wind speed drive the disease'),
                        explanation: i18n.t('A covariate can improve the fit by chance. It does not prove the covariate causes anything.'),
                    },
                ]}
            />
        ),
    },
    'covariates/check-future-weather': {
        title: () => i18n.t('Check your understanding of future weather in backtests'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('Why does a backtest not give the model the weather that was really observed in the periods it forecasts?')}
                options={[
                    {
                        label: i18n.t('Because that weather data is usually missing'),
                        explanation: i18n.t('The data is in the dataset. Chap hides it on purpose.'),
                    },
                    {
                        label: i18n.t('Because a real forecast will not have it either'),
                        correct: true,
                        explanation: i18n.t('The backtest should score the model as it will work in practice, so future weather comes from a provider, not from the record.'),
                    },
                    {
                        label: i18n.t('Because weather does not affect cases'),
                        explanation: i18n.t('It often does, usually with a lag. That is why covariates are worth testing.'),
                    },
                ]}
            />
        ),
    },
    'covariates/key-points': {
        title: () => i18n.t('Covariates in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('Covariates are model inputs next to past cases, found by exact column name.'),
                    i18n.t('Weather often acts on cases with a lag of weeks or months.'),
                    i18n.t('Future weather is estimated, in forecasts and in backtests alike.'),
                    i18n.t('Keep a covariate only if the model with it beats the model without it and the baselines.'),
                ]}
            />
        ),
    },
} satisfies Record<`covariates/${string}`, Explanation>;
