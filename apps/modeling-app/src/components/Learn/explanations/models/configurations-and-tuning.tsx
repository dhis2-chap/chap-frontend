import i18n from '@dhis2/d2-i18n';
import {
    AppLink,
    ArticleLink,
    Callout,
    Check,
    Example,
    InTheApp,
    KeyPoints,
    List,
    P,
    SubSection,
    Table,
    Terms,
    rich,
} from '../../blocks';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'configuration': {
        term: () => i18n.t('Configuration'),
        definition: () => i18n.t('The user options and additional covariates that turn a modeling package into a configured model.'),
        article: 'configurations-and-tuning',
    },
    'user-option': {
        term: () => i18n.t('User option (hyperparameter)'),
        definition: () => i18n.t('A setting of a modeling package that you choose before training, such as how many months back it looks at rainfall.'),
        article: 'configurations-and-tuning',
    },
    'tuning': {
        term: () => i18n.t('Tuning'),
        definition: () => i18n.t('Letting Chap try many configurations on the training periods and keep the one that scores best.'),
        article: 'configurations-and-tuning',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'configurations-and-tuning/what-it-holds': {
        title: () => i18n.t('What a configuration holds'),
        Body: () => (
            <>
                <Terms
                    items={[
                        {
                            term: i18n.t('User options'),
                            definition: i18n.t('The settings a package lets you change, for example how many months back it looks at rainfall. Statisticians call them hyperparameters. Each has a default value.'),
                        },
                        {
                            term: i18n.t('Additional covariates'),
                            definition: i18n.t('Extra data columns for the model to use, beyond the covariates the package needs. Only some packages allow them. Your dataset needs a column with exactly that name.'),
                        },
                        {
                            term: i18n.t('Configuration name'),
                            definition: i18n.t('Tells the configurations of one package apart. The model is then shown as the package name with the configuration name in square brackets, such as "Rain and season model [lag-2]".'),
                        },
                    ]}
                />
                <SubSection title={i18n.t('The default configuration')}>
                    <P>
                        {i18n.t('The app calls a configured model without a configuration name "Default configuration". It is the configuration the package was added to Chap Core with. Often that is just the package\'s own default values, but it can also set some user options or add covariates. "View info" shows what it holds.')}
                    </P>
                    <P>
                        {i18n.t('Not every package has a default configuration. Some come only with named ones. Where there is a default, it is the natural first thing to evaluate.')}
                    </P>
                </SubSection>
            </>
        ),
    },
    'configurations-and-tuning/setting-your-own': {
        title: () => i18n.t('Setting your own configuration'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('On the Models page, <new>New model</new> asks for a model template, a configuration name, the user options and, where the package allows it, "Additional continuous covariates". The configuration is saved as a new configured model.'),
                        { new: children => <AppLink to="/models/new">{children}</AppLink> },
                    )}
                </P>
                <P>
                    {i18n.t('You can also do it while starting a new evaluation. Under each modeling package, "Model configuration" lists the saved configurations. "Set your own configuration…" opens the same form, and "Add configuration" evaluates another configuration of the same package in the same run.')}
                </P>
            </>
        ),
    },
    'configurations-and-tuning/tuning': {
        title: () => i18n.t('Tuning automatically'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Needs Chap Core 2.9 or newer. Choose "Tune automatically (experimental)" under "Model configuration", and set how many "Configurations to try" (20 unless you change it, at most 100). It only works for packages that say which user options can be tuned. For other packages the choice reads "not supported by this modeling package".')}
                </P>
                <List
                    ordered
                    items={[
                        i18n.t('Chap takes only the data up to and including the evaluation\'s first now-point. The periods the evaluation scores stay hidden from tuning, so the result stays fair.'),
                        rich(
                            i18n.t('It tries configurations with different values for the user options that can be tuned. It tests each one with a backtest inside that earlier data, and scores it by the first metric in <defaults>Modeling defaults</defaults> that tuning can use. That is CRPS (log1p) unless someone changed the order.'),
                            { defaults: children => <AppLink to="/settings/modeling-defaults">{children}</AppLink> },
                        ),
                        i18n.t('It saves the best one as a new configured model, named "Tuned" and a short code, such as "Tuned 3f9a1c".'),
                        i18n.t('It evaluates that configured model on the evaluation\'s splits, like any other model. The Modeling App also evaluates the default configuration, or the first configuration of a package without one, so you can see what tuning adds. In a decision support setup, it leaves the default out if that has been evaluated already.'),
                    ]}
                />
                <P>
                    {i18n.t('Each configuration it tries is trained and scored on its own, so tuning takes much longer than evaluating one configuration.')}
                </P>
                <Example>
                    <P>{i18n.t('Made-up CRPS on one benchmark. Lower is better.')}</P>
                    <Table
                        head={[i18n.t('Model'), i18n.t('CRPS')]}
                        rows={[
                            [i18n.t('Seasonal shift persistence (baseline)'), '0.52'],
                            [i18n.t('Rain and season model'), '0.47'],
                            [i18n.t('Rain and season model [Tuned 3f9a1c]'), '0.45'],
                        ]}
                    />
                    <P>
                        {i18n.t('Tuning improved the score a little. Both configurations beat the baseline. Whether 0.45 instead of 0.47 matters depends on the decision the forecast supports.')}
                    </P>
                </Example>
                <Callout kind="warning">
                    <P>
                        {rich(
                            i18n.t('Tuning keeps the evaluation\'s test periods out of its search, so the tuned model\'s score is fair for that one pick. The risk comes back when you tune again and again on the same benchmark, or add many configurations and keep the one that scored best. Each extra try makes it more likely that the winner was just lucky. This is <bias>selection bias</bias>. Decide in advance which few configurations to try.'),
                            { bias: children => <ArticleLink to="selection-bias">{children}</ArticleLink> },
                        )}
                    </P>
                </Callout>
            </>
        ),
    },
    'configurations-and-tuning/in-the-app': {
        title: () => i18n.t('Configurations and tuning in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('On the <models>Models</models> page, "View info" lists a model\'s "User options" with the selected value and the default, and its covariates. <new>New model</new> saves a configuration.'),
                        {
                            models: children => <AppLink to="/models">{children}</AppLink>,
                            new: children => <AppLink to="/models/new">{children}</AppLink>,
                        },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('On the <evaluate>New evaluation</evaluate> page, "Model configuration" under each modeling package offers the saved configurations, tuning and your own configuration. Tuned models show up on <benchmarks>Benchmarks</benchmarks> next to the others.'),
                        {
                            evaluate: children => <AppLink to="/evaluate/from-dataset">{children}</AppLink>,
                            benchmarks: children => <AppLink to="/evaluate/benchmarks">{children}</AppLink>,
                        },
                    )}
                </P>
            </InTheApp>
        ),
    },
    'configurations-and-tuning/check': {
        title: () => i18n.t('Check your understanding of tuning'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('You tuned a package and the tuned model beats the default configuration. What do you check next?')}
                options={[
                    {
                        label: i18n.t('Nothing. Put it into a prediction setup.'),
                        explanation: i18n.t('Beating its own default says nothing about whether it beats a simple rule.'),
                    },
                    {
                        label: i18n.t('Whether it beats the baseline models on the same benchmark'),
                        correct: true,
                        explanation: i18n.t('A model that does not beat the baselines should not go into a prediction setup, tuned or not.'),
                    },
                    {
                        label: i18n.t('Tune again with 100 configurations to get an even better score'),
                        explanation: i18n.t('More rounds on the same benchmark make it more likely that the best score is luck.'),
                    },
                ]}
            />
        ),
    },
    'configurations-and-tuning/key-points': {
        title: () => i18n.t('Configurations and tuning in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('A configuration is the user options and additional covariates of a modeling package.'),
                    i18n.t('Every configuration is its own configured model, with its own scores.'),
                    i18n.t('Tuning (Chap Core 2.9 or newer) searches only in the training periods, then evaluates the best configuration next to the default.'),
                    i18n.t('Try few configurations, decided in advance, and always compare with the baselines.'),
                ]}
            />
        ),
    },
} satisfies Record<`configurations-and-tuning/${string}`, Explanation>;
