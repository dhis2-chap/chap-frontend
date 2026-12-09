import i18n from '@dhis2/d2-i18n';
import {
    ArticleLink,
    Callout,
    List,
    P,
    Steps,
    Table,
    rich,
} from '../../blocks';
import { MLprojectBuilder } from '../../interactive/MLprojectBuilder/MLprojectBuilder';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'verified-model': {
        term: () => i18n.t('Verified model'),
        definition: () => i18n.t('A model version on the Chap Model Marketplace whose code three maintainers reviewed, and which registers, trains and predicts. It says nothing about forecast quality.'),
        article: 'marketplace-listing',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'marketplace-listing/verified-and-unverified': {
        title: () => i18n.t('Verified and unverified models'),
        Body: () => (
            <>
                <P>
                    {i18n.t('The Chap Model Marketplace lists modeling packages that any Chap installation can install with chap-admin. Each listed version is either unverified or verified. Verification applies to one version, the exact code and the published image, not to every version of a model.')}
                </P>
                <Table
                    head={['', i18n.t('Unverified'), i18n.t('Verified')]}
                    rows={[
                        [i18n.t('Code reviewed'), i18n.t('No'), i18n.t('Yes, by three maintainers')],
                        [i18n.t('Listed when'), i18n.t('Its automatic checks pass and one maintainer merges it'), i18n.t('Three maintainers approve a request to verify it')],
                        [i18n.t('chap-admin install'), i18n.t('Only as a custom image, at your own risk'), i18n.t('Yes, as the stable version')],
                    ]}
                />
                <P>{i18n.t('For a verified version the maintainers check that')}</P>
                <List
                    items={[
                        i18n.t('the code at the pinned commit is reviewed,'),
                        i18n.t('the model is a chapkit service with a published image built from that commit,'),
                        i18n.t('the service registers with chap-core and can train and predict,'),
                        i18n.t('the marketplace entry is valid.'),
                    ]}
                />
                <Callout kind="warning">
                    <P>
                        {rich(
                            i18n.t('Verified does not assess or guarantee model performance. A model that trains and predicts can still forecast badly for your place, disease or data. It is not a security audit or legal clearance either. <rely>Evaluate the model on your data</rely> before using its forecasts.'),
                            { rely: children => <ArticleLink to="adding-models" section="adding-models/before-you-rely">{children}</ArticleLink> },
                        )}
                    </P>
                </Callout>
            </>
        ),
    },
    'marketplace-listing/steps': {
        title: () => i18n.t('List your model, step by step'),
        Body: () => (
            <Steps
                steps={[
                    {
                        title: i18n.t('Publish the model as a chapkit service'),
                        body: (
                            <P>
                                {rich(
                                    i18n.t('Every listed model is a chapkit service with a published image. <publish>Package and publish your model</publish> gets you there, and tags the image with the commit it was built from.'),
                                    { publish: children => <ArticleLink to="package-and-publish">{children}</ArticleLink> },
                                )}
                            </P>
                        ),
                    },
                    {
                        title: i18n.t('Describe the model'),
                        body: (
                            <>
                                <P>
                                    {rich(
                                        i18n.t('Describe the model in its MLproject file, since the marketplace and chap-core both read the details from the running service. The <code>meta_data</code> block holds the name shown in the app, a description, the author, organization, contact, citation and your own <status>maturity status</status>. <code>supported_period_type</code> says week, month or any, and <code>user_options</code> lists the settings users may change.'),
                                        { status: children => <ArticleLink to="model-status-and-health" section="model-status-and-health/maturity-status">{children}</ArticleLink> },
                                    )}
                                </P>
                                <MLprojectBuilder initial={{ recordPackages: true }} />
                                <P>
                                    {rich(
                                        i18n.t('<describe>Describe your model and let users configure it</describe> explains every line. Publish the changed file as a new version.'),
                                        { describe: children => <ArticleLink to="bring-your-model" section="bring-your-model/options-and-description">{children}</ArticleLink> },
                                    )}
                                </P>
                            </>
                        ),
                    },
                    {
                        title: i18n.t('Open a pull request to the marketplace'),
                        body: (
                            <>
                                <P>
                                    {rich(i18n.t('The marketplace is the GitHub repository <code>dhis2-chap/chap-marketplace</code>. Add one YAML file for your model under <code>models/</code>, following the annotated example in <code>models/README.md</code>. It pins each version to your repository, the full commit and the image built from it, and lists the configurations chap-admin adds when it installs the model.'))}
                                </P>
                                <P>{i18n.t('Start the version as unverified. A maintainer merges it once the automatic checks pass, without reviewing the code, and the site lists it in the unverified section.')}</P>
                            </>
                        ),
                    },
                    {
                        title: i18n.t('Ask for verification'),
                        body: (
                            <P>
                                {i18n.t('Open a second pull request that sets the version to verified and makes it the stable version, or ask the maintainers to. Three maintainers review the code and approve it, and the merge verifies the version. Only then does chap-admin install it by default.')}
                            </P>
                        ),
                    },
                ]}
            />
        ),
    },
} satisfies Record<`marketplace-listing/${string}`, Explanation>;
