/*
**	ProjectCard
*/

import { url, deployment } from './ldpercyApp.js';

export class ProjectCard extends HTMLElement {

	/** @type {string} */
	projectName = '';
	/** @type {string} */
	projectPath = '';

	static observedAttributes = [
		'project-name',
		'project-path',
		'production-path'
	];



	constructor() {
		super();				// Always call super first in constructor

		const template = /** @type {HTMLTemplateElement} */ (document.getElementById('template-projectCard'));
		const templateContent = template.content;

		this.attachShadow({ mode: 'open' });
		this.shadowRoot.appendChild(templateContent.cloneNode(true));
		/*
		this.shadowRoot.innerHTML = `
			<style>
				.project-icon { width:2em; }
				h3 { margin-top:0em; }
				.project-body {
					display:grid;
					grid-template-columns: 1fr 1fr;

					// img {
					// 	height: calc(20 * var(--project-base-length));
					// 	text-align: end;
					// }
				}
				dl {
					display:grid;
					grid-template-columns: 1fr 2fr;
					dt:before {
						content: '⋄ ';
					}
				}
				@media (max-width: 900px) {
					dl {
						grid-template-columns: 1fr;
						dt:before { content:''; }
						dt:after { content:':'; }
					}
				}

			</style>

			<h3>
				<slot name="project-icon">project-icon</slot>
				<slot name="project-name">project-name</slot>
			</h3>

			<div class="project-body">
				<div>
					<slot name="description">
						project description
					</slot>
					<dl>
						<dt>Repository</dt>
						<dd><slot name="repository"></dd>
						<dt>Site</dt>
						<dd><slot name="site"></dd>
						<dt>Status</dt>
						<dd><slot name="status"></dd>
						<dt>Technology</dt>
						<dd><slot name="technology"></dd>
						<dt>Version</dt>
						<dd><slot name="version"></dd>
						<dt>Date</dt>
						<dd><slot name="date"></dd>
					</dl>
				</div>
				<div>
					<slot name="project-image">project-image</slot>
				</div>
			</div>

		`;
		*/
		// something is enforcing a min-width...


		//console.log('this', this);
		//console.log('document', document);
		//console.log('shadowRoot', this.shadowRoot);


		// this.shadowRoot.querySelectorAll('input').forEach(
		// 	(element) => {
		// 		element.addEventListener(
		// 			'change',
		// 			(event) => {
		// 				const eventTarget = /** @type {HTMLInputElement} */ (event.target);
		// 				this.internalUpdate(eventTarget.value);
		// 			}
		// 		);
		// 	}
		// );

	}/* constructor */


	async connectedCallback() {
		this.projectName = this.attributes['project-name'].value;
		//console.log(`Project card added: ${this.attributes['project-name'].value}, ${this.attributes['project-path'].value}`);

		let projectDataPath;

		if (deployment === 'production' && this.attributes['production-path']) {
			projectDataPath = `${this.attributes['production-path'].value}project.js`;
			// Note: this mightn't pass same-origin tests
			// Might need to use fetch or some other CORS amenable technique
		}
		else
		{
			projectDataPath = `/${this.attributes['project-path'].value}project.js`;
		}

		//const projectDataPath = `/${this.attributes['project-path'].value}project.js`;
		console.log('projectDataPath',projectDataPath);

		//project title & path
		this.shadowRoot.querySelector('slot[name=project-name]').innerHTML	= this.attributes['project-name'].value;
		this.shadowRoot.querySelector('.project-title-anchor').setAttribute('href', `/${this.attributes['project-path'].value}` );


		try {
			/** @type ProjectData*/
			const projectData = (await import(projectDataPath)).default;
			//console.debug(`${this.projectName} data:`, projectData);
			this.populateCard(projectData);
		}
		catch (error){
			console.warn(`Project unavailable: ${projectDataPath}`);
			console.log(error);
		}
	}/* connectedCallback */


	disconnectedCallback() {
		//console.log('Custom element removed from page.');
	}


	connectedMoveCallback() {
		//console.log('Custom element moved with moveBefore()');
	}


	adoptedCallback() {
		//console.log('Custom element moved to new page.');
	}


	// attributeChangedCallback(name, oldValue, newValue) {
	// 	console.log(
	// 		`Attribute ${name} has changed from ${oldValue} to ${newValue}.`,
	// 	);
	// }


	/** @param {ProjectData} projectData */
	populateCard(projectData) {
		let images = '';
		let tagHtml = '';

		//project icon
		const iconSrc = `/${this.attributes['project-path'].value}favicon.svg`;
		this.shadowRoot.querySelector('.project-icon').setAttribute('src', iconSrc);
		this.shadowRoot.querySelector('.project-icon-anchor').setAttribute('href', projectData.repository);

		this.shadowRoot.querySelector('.project-description').innerHTML	= projectData.description;

		const siteLink = /** @type {HTMLAnchorElement} */ (this.shadowRoot.querySelector('a#project-site-link'));

		let siteUrl = `${url.origin}/${this.attributes['project-path'].value}`;

		siteLink.href = siteUrl;

		this.shadowRoot.querySelector('slot[name=site]').innerHTML = siteUrl.replace(/https?:\/\//,'');

		this.shadowRoot.querySelector('slot[name=repository]').innerHTML	= projectData.repository.replace(/https?:\/\//,'');

		const repoLink = /** @type {HTMLAnchorElement} */ (this.shadowRoot.querySelector('a#project-repository-link'));
		repoLink.href = projectData.repository;

		// release
		this.shadowRoot.querySelector('slot[name=version]').innerHTML		= projectData.version;
		this.shadowRoot.querySelector('.release-date').innerHTML			= projectData.date;
		this.shadowRoot.querySelector('.release-date').setAttribute('datetime', projectData.date);
		this.shadowRoot.querySelector('slot[name=status]').innerHTML		= projectData.status;

		// screenshots/examples
		if (projectData.screenshot) {
			projectData.screenshot.forEach(
				(item) => {
					let imgLink = `/${this.attributes['project-path'].value}${item.link||''}`;
					images += `
						<a href="${imgLink}">
							<img src="/${this.attributes['project-path'].value}${item.path}">
						</a>
					`;
				}
			);

			this.shadowRoot.querySelector('.project-image').innerHTML = images;
		}

		if (projectData.tag) {
			projectData.tag.forEach(
				(item) => {
					tagHtml += `<b class="${item}">${item}</b> `;
				}
			);

			this.shadowRoot.querySelector('span.tag').innerHTML = tagHtml;
		}


	}/* populateCard */


}/* class ProjectCard */


customElements.define('project-card', ProjectCard);
